package com.greennest.guesthouse.washing.service;

import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.washing.dto.WashingDtos.MachineDto;
import com.greennest.guesthouse.washing.dto.WashingDtos.SessionDto;
import com.greennest.guesthouse.washing.entity.UsageSession;
import com.greennest.guesthouse.washing.entity.WashingMachine;
import com.greennest.guesthouse.washing.repository.UsageSessionRepository;
import com.greennest.guesthouse.washing.repository.WashingMachineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

@Service
@Transactional
public class WashingService {

    private final WashingMachineRepository machines;
    private final UsageSessionRepository sessions;
    private final Clock clock;

    public WashingService(WashingMachineRepository machines, UsageSessionRepository sessions, Clock clock) {
        this.machines = machines;
        this.sessions = sessions;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public MachineDto status() {
        WashingMachine machine = machines.findById(WashingMachine.ID).orElseThrow();
        User user = machine.getCurrentUser();
        return user == null
                ? new MachineDto(false, null, null, null)
                : new MachineDto(true, user.getId(), user.getName(), machine.getStartedAt());
    }

    @Transactional(readOnly = true)
    public List<SessionDto> history() {
        return sessions.findTop20ByOrderByStartedAtDesc().stream()
                .map(s -> new SessionDto(s.getId(), s.getUser().getName(), s.getStartedAt(), s.getEndedAt()))
                .toList();
    }

    public MachineDto start(User user) {
        Instant now = clock.instant();
        if (machines.claim(user, now) == 0) {
            MachineDto current = status();
            throw ApiException.conflict(user.getId().equals(current.userId())
                    ? "You are already using the machine."
                    : "The machine is already in use by " + current.userName() + ".");
        }
        sessions.save(new UsageSession(user, now, null));
        return status();
    }

    public MachineDto release(User user) {
        if (!releaseIfHeldBy(user)) {
            throw ApiException.forbidden("Only the current user can release the machine.");
        }
        return status();
    }

    /** Admin override for a session somebody forgot to close. */
    public MachineDto forceRelease() {
        User holder = machines.findById(WashingMachine.ID).orElseThrow().getCurrentUser();
        if (holder == null) {
            throw ApiException.conflict("The machine is already free.");
        }
        releaseIfHeldBy(holder);
        return status();
    }

    public boolean releaseIfHeldBy(User user) {
        if (machines.release(user) == 0) {
            return false;
        }
        sessions.findFirstByUserAndEndedAtIsNull(user).ifPresent(s -> {
            s.end(clock.instant());
            sessions.save(s);
        });
        return true;
    }
}
