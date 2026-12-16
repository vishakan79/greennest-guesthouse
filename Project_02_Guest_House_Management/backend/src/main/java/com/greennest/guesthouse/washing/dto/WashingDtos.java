package com.greennest.guesthouse.washing.dto;

import java.time.Instant;

public final class WashingDtos {
    private WashingDtos() {}

    public record MachineDto(boolean inUse, Long userId, String userName, Instant startedAt) {}

    public record SessionDto(Long id, String userName, Instant startedAt, Instant endedAt) {}
}
