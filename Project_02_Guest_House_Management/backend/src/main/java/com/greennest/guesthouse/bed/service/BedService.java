package com.greennest.guesthouse.bed.service;

import com.greennest.guesthouse.bed.dto.BedDtos.AssignForm;
import com.greennest.guesthouse.bed.dto.BedDtos.BedDto;
import com.greennest.guesthouse.bed.dto.BedDtos.BedForm;
import com.greennest.guesthouse.bed.entity.Bed;
import com.greennest.guesthouse.bed.repository.BedRepository;
import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.user.repository.UserRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BedService {

    private final BedRepository beds;
    private final UserRepository users;

    public BedService(BedRepository beds, UserRepository users) {
        this.beds = beds;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<BedDto> list() {
        return beds.findAllByOrderByBedNumberAsc().stream().map(BedDto::from).toList();
    }

    public BedDto create(BedForm form) {
        String number = form.bedNumber().trim().toUpperCase();
        if (beds.existsByBedNumberIgnoreCase(number)) {
            throw ApiException.conflict("Bed " + number + " already exists.");
        }
        return BedDto.from(beds.save(new Bed(number, form.room().trim())));
    }

    public BedDto assign(Long bedId, AssignForm form) {
        Bed bed = find(bedId);
        boolean hasGuest = form.guestName() != null && !form.guestName().isBlank();
        if ((form.userId() == null) == !hasGuest) {
            throw ApiException.badRequest("Choose either a user or enter a guest name.");
        }
        if (bed.isOccupied()) {
            throw ApiException.conflict("Bed " + bed.getBedNumber() + " is already occupied.");
        }
        if (hasGuest) {
            bed.assignGuest(form.guestName().trim());
        } else {
            User user = users.findById(form.userId())
                    .filter(User::isActive)
                    .orElseThrow(() -> ApiException.badRequest("Choose an active user."));
            beds.findByOccupant(user).ifPresent(other -> {
                throw ApiException.conflict(user.getName() + " already has bed " + other.getBedNumber() + ".");
            });
            bed.assign(user);
        }
        return BedDto.from(bed);
    }

    public BedDto vacate(Long bedId) {
        Bed bed = find(bedId);
        if (!bed.isOccupied()) {
            throw ApiException.conflict("This bed is already available.");
        }
        bed.vacate();
        return BedDto.from(bed);
    }

    public void vacateFor(User user) {
        beds.findByOccupant(user).ifPresent(Bed::vacate);
    }

    private Bed find(Long id) {
        return beds.findById(id).orElseThrow(() -> ApiException.notFound("Bed not found."));
    }
}
