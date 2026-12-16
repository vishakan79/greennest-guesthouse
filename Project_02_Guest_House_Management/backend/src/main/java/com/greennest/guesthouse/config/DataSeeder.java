package com.greennest.guesthouse.config;

import com.greennest.guesthouse.bed.entity.Bed;
import com.greennest.guesthouse.bed.repository.BedRepository;
import com.greennest.guesthouse.cleaning.entity.CleaningTask;
import com.greennest.guesthouse.cleaning.repository.CleaningTaskRepository;
import com.greennest.guesthouse.house.entity.GuestHouse;
import com.greennest.guesthouse.house.repository.GuestHouseRepository;
import com.greennest.guesthouse.issue.entity.Issue;
import com.greennest.guesthouse.issue.entity.IssueCategory;
import com.greennest.guesthouse.issue.entity.IssueStatus;
import com.greennest.guesthouse.issue.repository.IssueRepository;
import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.user.repository.UserRepository;
import com.greennest.guesthouse.washing.entity.UsageSession;
import com.greennest.guesthouse.washing.entity.WashingMachine;
import com.greennest.guesthouse.washing.repository.UsageSessionRepository;
import com.greennest.guesthouse.washing.repository.WashingMachineRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/** Creates the records the app needs, before the server starts accepting requests. */
@Component
public class DataSeeder implements SmartInitializingSingleton {
    private final UserRepository users;
    private final BedRepository beds;
    private final CleaningTaskRepository cleaning;
    private final IssueRepository issues;
    private final GuestHouseRepository houses;
    private final WashingMachineRepository machines;
    private final UsageSessionRepository sessions;
    private final PasswordEncoder encoder;
    private final Clock clock;
    private final boolean demoData;

    public DataSeeder(UserRepository users, BedRepository beds, CleaningTaskRepository cleaning, IssueRepository issues,
               GuestHouseRepository houses, WashingMachineRepository machines, UsageSessionRepository sessions,
               PasswordEncoder encoder, Clock clock, @Value("${app.seed-demo-data}") boolean demoData) {
        this.users = users;
        this.beds = beds;
        this.cleaning = cleaning;
        this.issues = issues;
        this.houses = houses;
        this.machines = machines;
        this.sessions = sessions;
        this.encoder = encoder;
        this.clock = clock;
        this.demoData = demoData;
    }

    @Override
    @Transactional
    public void afterSingletonsInstantiated() {
        if (users.count() > 0) {
            return;
        }
        machines.save(new WashingMachine());
        houses.save(new GuestHouse("GreenNest Guest House",
                "No. 12, Lake View Street, Sholinganallur, OMR, Chennai, Tamil Nadu 600119",
                "Near Sholinganallur Junction", 12.9010, 80.2279, "Mr. Selvam", "9840012345"));
        users.save(new User("Admin", "ADM001", "Administration", "admin@greennest.test", "9840000000",
                encoder.encode("Admin@123"), Role.ADMIN));
        if (demoData) {
            seedDemo();
        }
    }

    private void seedDemo() {
        String password = encoder.encode("User@123");
        List<User> people = new ArrayList<>();
        String[][] rows = {
                {"Priya Raman", "EMP101", "Engineering", "priya"}, {"Arun Kumar", "EMP102", "Finance", "arun"},
                {"Karthik S", "EMP103", "Engineering", "karthik"}, {"Divya Lakshmi", "EMP104", "HR", "divya"},
                {"Rahul Menon", "EMP105", "Sales", "rahul"}};
        for (int i = 0; i < rows.length; i++) {
            String[] r = rows[i];
            people.add(users.save(new User(r[0], r[1], r[2], r[3] + "@greennest.test", "984001000" + (i + 1),
                    password, Role.USER)));
        }

        for (int i = 1; i <= 10; i++) {
            Bed bed = new Bed("B-%02d".formatted(i), "Room " + (101 + (i - 1) / 2));
            if (i <= 5) bed.assign(people.get(i - 1));
            if (i == 7) bed.assignGuest("Visiting Guest - Meena");
            beds.save(bed);
        }

        LocalDate saturday = CleaningTask.weekOf(LocalDate.now(clock)).plusDays(5);
        for (int week = -3; week <= 2; week++) {
            CleaningTask task = new CleaningTask(saturday.plusWeeks(week),
                    people.get(Math.floorMod(week, people.size())));
            if (week < 0) {
                task.approve(saturday.plusWeeks(week).atTime(11, 0).atZone(clock.getZone()).toInstant());
            }
            cleaning.save(task);
        }

        Instant now = clock.instant();
        for (int i = 1; i <= 4; i++) {
            Instant start = now.minus(i * 7L, ChronoUnit.HOURS);
            sessions.save(new UsageSession(people.get(i), start, start.plus(45, ChronoUnit.MINUTES)));
        }

        sampleIssue(people.get(1), IssueCategory.PLUMBING, "Bathroom tap is leaking",
                "The wash basin tap in Room 101 drips continuously even when closed.", 1, null);
        sampleIssue(people.get(0), IssueCategory.ELECTRICAL, "Bedroom fan not working",
                "The ceiling fan near bed B-01 stopped working last night.", 2, IssueStatus.UNDER_REVIEW);
        sampleIssue(people.get(2), IssueCategory.FURNITURE, "Broken chair in study area",
                "One leg of the study chair is loose and the chair wobbles.", 5, IssueStatus.IN_PROGRESS);
        sampleIssue(people.get(3), IssueCategory.WASHING_MACHINE, "Washing machine drain blocked",
                "Water was not draining after the wash cycle finished.", 12, IssueStatus.RESOLVED);
    }

    private void sampleIssue(User reporter, IssueCategory category, String title, String description,
                             int daysAgo, IssueStatus status) {
        Instant at = clock.instant().minus(daysAgo, ChronoUnit.DAYS);
        Issue issue = new Issue(reporter, category, title, description, null, at, at);
        if (status != null) {
            boolean resolved = status == IssueStatus.RESOLVED;
            if (resolved) issue.setResolution("Drain filter cleaned and tested.");
            issue.record(status, resolved ? "Drain filter cleaned and tested." : "Admin is looking into it",
                    "Admin", at.plus(3, ChronoUnit.HOURS));
        }
        issues.save(issue);
    }
}
