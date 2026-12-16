package com.greennest.guesthouse.security.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class AuthToken {
    /** SHA-256 of the bearer token; the raw token is never stored. */
    @Id private String tokenHash;
    @ManyToOne(optional = false) private User user;
    private Instant expiresAt;

    protected AuthToken() {}

    public AuthToken(String tokenHash, User user, Instant expiresAt) {
        this.tokenHash = tokenHash;
        this.user = user;
        this.expiresAt = expiresAt;
    }

    public User getUser() { return user; }
    public Instant getExpiresAt() { return expiresAt; }
}
