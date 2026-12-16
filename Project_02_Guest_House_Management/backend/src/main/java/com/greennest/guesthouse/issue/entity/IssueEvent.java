package com.greennest.guesthouse.issue.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Embeddable
public class IssueEvent {
    @Enumerated(EnumType.STRING) private IssueStatus status;
    @Column(length = 2000) private String note;
    private String actor;
    private Instant happenedAt;

    protected IssueEvent() {}

    public IssueEvent(IssueStatus status, String note, String actor, Instant happenedAt) {
        this.status = status;
        this.note = note;
        this.actor = actor;
        this.happenedAt = happenedAt;
    }

    public IssueStatus getStatus() { return status; }
    public String getNote() { return note; }
    public String getActor() { return actor; }
    public Instant getHappenedAt() { return happenedAt; }
}
