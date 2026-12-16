package com.greennest.guesthouse.dashboard.service;

import com.greennest.guesthouse.bed.dto.BedDtos.BedDto;
import com.greennest.guesthouse.bed.service.BedService;
import com.greennest.guesthouse.cleaning.entity.CleaningStatus;
import com.greennest.guesthouse.cleaning.repository.CleaningTaskRepository;
import com.greennest.guesthouse.dashboard.dto.DashboardDtos.Stats;
import com.greennest.guesthouse.issue.entity.IssueStatus;
import com.greennest.guesthouse.issue.repository.IssueRepository;
import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.repository.UserRepository;
import com.greennest.guesthouse.washing.service.WashingService;
import org.springframework.stereotype.Service;

import java.util.EnumSet;

@Service
public class DashboardService {
    private final UserRepository users;
    private final BedService beds;
    private final WashingService washing;
    private final CleaningTaskRepository cleaning;
    private final IssueRepository issues;

    public DashboardService(UserRepository users, BedService beds, WashingService washing,
                            CleaningTaskRepository cleaning, IssueRepository issues) {
        this.users = users;
        this.beds = beds;
        this.washing = washing;
        this.cleaning = cleaning;
        this.issues = issues;
    }

    public Stats stats() {
        var allBeds = beds.list();
        long occupied = allBeds.stream().filter(BedDto::occupied).count();
        long resolved = issues.countByStatusIn(EnumSet.of(IssueStatus.RESOLVED, IssueStatus.CLOSED));
        long total = issues.count();
        return new Stats(users.countByRole(Role.USER), allBeds.size(), allBeds.size() - occupied, occupied,
                washing.status(), cleaning.countByStatusNot(CleaningStatus.COMPLETED),
                total, total - resolved, resolved);
    }
}
