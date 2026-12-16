package com.greennest.guesthouse.washing.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class WashingMachine {
    public static final long ID = 1L;

    @Id private Long id = ID;
    @ManyToOne private User currentUser;
    private Instant startedAt;

    public User getCurrentUser() { return currentUser; }
    public Instant getStartedAt() { return startedAt; }
}
