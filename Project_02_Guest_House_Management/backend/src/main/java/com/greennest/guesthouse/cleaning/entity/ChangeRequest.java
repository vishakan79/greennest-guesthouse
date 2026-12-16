package com.greennest.guesthouse.cleaning.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
public class ChangeRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) private CleaningTask task;
    @ManyToOne(optional = false) private User requestedBy;
    private LocalDate currentDate_;
    private LocalDate proposedDate;
    @Column(length = 500) private String reason;
    @Enumerated(EnumType.STRING) private RequestStatus status = RequestStatus.PENDING;
    private Instant createdAt;

    protected ChangeRequest() {}

    public ChangeRequest(CleaningTask task, User requestedBy, LocalDate proposedDate, String reason, Instant now) {
        this.task = task;
        this.requestedBy = requestedBy;
        this.currentDate_ = task.getScheduledDate();
        this.proposedDate = proposedDate;
        this.reason = reason;
        this.createdAt = now;
    }

    public void decide(boolean approve) { this.status = approve ? RequestStatus.APPROVED : RequestStatus.REJECTED; }

    public Long getId() { return id; }
    public CleaningTask getTask() { return task; }
    public User getRequestedBy() { return requestedBy; }
    public LocalDate getFromDate() { return currentDate_; }
    public LocalDate getProposedDate() { return proposedDate; }
    public String getReason() { return reason; }
    public RequestStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
}
