package com.greennest.guesthouse.washing.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class UsageSession {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) private User user;
    private Instant startedAt;
    private Instant endedAt;

    protected UsageSession() {}

    public UsageSession(User user, Instant startedAt, Instant endedAt) {
        this.user = user;
        this.startedAt = startedAt;
        this.endedAt = endedAt;
    }

    public void end(Instant now) { this.endedAt = now; }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getEndedAt() { return endedAt; }
}
