package com.greennest.guesthouse.publicinfo.service;

import com.greennest.guesthouse.bed.service.BedService;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.TaskDto;
import com.greennest.guesthouse.cleaning.entity.CleaningStatus;
import com.greennest.guesthouse.cleaning.service.CleaningService;
import com.greennest.guesthouse.house.entity.GuestHouse;
import com.greennest.guesthouse.house.repository.GuestHouseRepository;
import com.greennest.guesthouse.publicinfo.dto.PublicDtos.HouseBoard;
import com.greennest.guesthouse.washing.service.WashingService;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.Objects;

/** What the front page may show without signing in: counts and dates only, never people. */
@Service
public class PublicBoardService {
    private final GuestHouseRepository houses;
    private final BedService beds;
    private final WashingService washing;
    private final CleaningService cleaning;
    private final Clock clock;

    public PublicBoardService(GuestHouseRepository houses, BedService beds, WashingService washing,
                              CleaningService cleaning, Clock clock) {
        this.houses = houses;
        this.beds = beds;
        this.washing = washing;
        this.cleaning = cleaning;
        this.clock = clock;
    }

    public HouseBoard board() {
        GuestHouse house = houses.findById(1L).orElseThrow();
        var allBeds = beds.list();
        LocalDate today = LocalDate.now(clock);
        LocalDate next = cleaning.list().stream()
                .filter(t -> t.status() != CleaningStatus.COMPLETED && !t.scheduledDate().isBefore(today))
                .map(TaskDto::scheduledDate)
                .filter(Objects::nonNull)
                .min(Comparator.naturalOrder())
                .orElse(null);
        return new HouseBoard(house.getName(), house.getLandmark(), allBeds.size(),
                allBeds.stream().filter(b -> !b.occupied()).count(), !washing.status().inUse(), next);
    }
}
