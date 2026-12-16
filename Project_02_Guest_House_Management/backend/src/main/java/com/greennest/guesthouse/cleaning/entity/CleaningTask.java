package com.greennest.guesthouse.cleaning.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

@Entity
public class CleaningTask {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /** Monday of the week; unique, so there is exactly one cleaning per week. */
    @Column(nullable = false, unique = true) private LocalDate weekStart;
    @Column(nullable = false) private LocalDate scheduledDate;
    @ManyToOne(optional = false) private User assignee;
    @Enumerated(EnumType.STRING) private CleaningStatus status = CleaningStatus.SCHEDULED;
    private String photo;
    @Column(length = 500) private String completionNote;
    @Column(length = 500) private String adminRemark;
    private Instant submittedAt;
    private Instant completedAt;

    protected CleaningTask() {}

    public CleaningTask(LocalDate scheduledDate, User assignee) {
        this.assignee = assignee;
        moveTo(scheduledDate);
    }

    public static LocalDate weekOf(LocalDate date) {
        return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    public final void moveTo(LocalDate date) {
        this.scheduledDate = date;
        this.weekStart = weekOf(date);
    }

    public void reassign(User user) {
        this.assignee = user;
        this.status = CleaningStatus.SCHEDULED;
        this.adminRemark = null;
    }

    public void start() { this.status = CleaningStatus.IN_PROGRESS; }

    public void submit(String photo, String note, Instant now) {
        this.photo = photo;
        this.completionNote = note;
        this.submittedAt = now;
        this.adminRemark = null;
        this.status = CleaningStatus.PENDING_VERIFICATION;
    }

    public void approve(Instant now) {
        this.status = CleaningStatus.COMPLETED;
        this.completedAt = now;
    }

    public void sendBack(String remark) {
        this.status = CleaningStatus.IN_PROGRESS;
        this.adminRemark = remark;
    }

    public Long getId() { return id; }
    public LocalDate getWeekStart() { return weekStart; }
    public LocalDate getScheduledDate() { return scheduledDate; }
    public User getAssignee() { return assignee; }
    public CleaningStatus getStatus() { return status; }
    public String getPhoto() { return photo; }
    public String getCompletionNote() { return completionNote; }
    public String getAdminRemark() { return adminRemark; }
    public Instant getSubmittedAt() { return submittedAt; }
    public Instant getCompletedAt() { return completedAt; }
}
