package com.greennest.guesthouse.bed.dto;

import com.greennest.guesthouse.bed.entity.Bed;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class BedDtos {
    private BedDtos() {}

    public record BedForm(@NotBlank(message = "Bed number is required") @Size(max = 20) String bedNumber,
                          @NotBlank(message = "Room is required") @Size(max = 40) String room) {}

    /** Exactly one of userId or guestName. */
    public record AssignForm(Long userId, @Size(max = 60) String guestName) {}

    public record BedDto(Long id, String bedNumber, String room, boolean occupied,
                         Long occupantId, String occupantName) {
        public static BedDto from(Bed b) {
            return new BedDto(b.getId(), b.getBedNumber(), b.getRoom(), b.isOccupied(),
                    b.getOccupant() == null ? null : b.getOccupant().getId(), b.occupantName());
        }
    }
}
