package com.greennest.guesthouse.issue.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Issue {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) private User reporter;
    @Enumerated(EnumType.STRING) private IssueCategory category;
    private String title;
    @Column(length = 2000) private String description;
    private String photo;
    private Instant occurredAt;
    private Instant createdAt;
    private Instant updatedAt;
    @Enumerated(EnumType.STRING) private IssueStatus status = IssueStatus.SUBMITTED;
    @Column(length = 2000) private String hrResponse;
    @Column(length = 2000) private String resolution;

    @ElementCollection
    @OrderColumn
    private List<IssueEvent> history = new ArrayList<>();

    protected Issue() {}

    public Issue(User reporter, IssueCategory category, String title, String description, String photo,
                 Instant occurredAt, Instant now) {
        this.reporter = reporter;
        this.category = category;
        this.title = title;
        this.description = description;
        this.photo = photo;
        this.occurredAt = occurredAt;
        this.createdAt = now;
        record(IssueStatus.SUBMITTED, "Issue raised", reporter.getName(), now);
    }

    public void record(IssueStatus newStatus, String note, String by, Instant now) {
        this.status = newStatus;
        this.updatedAt = now;
        history.add(new IssueEvent(newStatus, note, by, now));
    }

    public void setHrResponse(String hrResponse) { this.hrResponse = hrResponse; }
    public void setResolution(String resolution) { this.resolution = resolution; }

    /** Human-friendly ID used in the UI and in the HR email. */
    public String code() { return "GH-%04d".formatted(id); }

    public Long getId() { return id; }
    public User getReporter() { return reporter; }
    public IssueCategory getCategory() { return category; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getPhoto() { return photo; }
    public Instant getOccurredAt() { return occurredAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public IssueStatus getStatus() { return status; }
    public String getHrResponse() { return hrResponse; }
    public String getResolution() { return resolution; }
    public List<IssueEvent> getHistory() { return history; }
}
