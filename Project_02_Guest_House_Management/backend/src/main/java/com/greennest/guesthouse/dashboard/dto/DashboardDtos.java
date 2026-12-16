package com.greennest.guesthouse.dashboard.dto;

import com.greennest.guesthouse.washing.dto.WashingDtos.MachineDto;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record Stats(long totalUsers, long totalBeds, long availableBeds, long occupiedBeds,
                 MachineDto washing, long pendingCleaning, long totalIssues,
                 long pendingIssues, long resolvedIssues) {}
}
