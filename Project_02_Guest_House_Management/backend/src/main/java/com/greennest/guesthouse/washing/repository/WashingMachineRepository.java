package com.greennest.guesthouse.washing.repository;

import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.washing.entity.WashingMachine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

public interface WashingMachineRepository extends JpaRepository<WashingMachine, Long> {
    /**
     * Claims the machine in a single UPDATE. The database locks the row, so when two users press
     * Start at the same moment only one of them updates it; the other gets 0.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update WashingMachine m set m.currentUser = :user, m.startedAt = :now "
            + "where m.id = 1 and m.currentUser is null")
    int claim(@Param("user") User user, @Param("now") Instant now);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update WashingMachine m set m.currentUser = null, m.startedAt = null "
            + "where m.id = 1 and m.currentUser = :user")
    int release(@Param("user") User user);
}
