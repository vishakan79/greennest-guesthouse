package com.greennest.guesthouse.publicinfo.dto;

import java.time.LocalDate;

public final class PublicDtos {
    private PublicDtos() {}

    public record HouseBoard(String name, String landmark, long totalBeds, long freeBeds, boolean washingFree,
                      LocalDate nextCleaning) {}
}
