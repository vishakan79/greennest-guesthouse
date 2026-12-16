package com.greennest.guesthouse.issue.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class EmailLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long issueId;
    private String recipient;
    private String subject;
    @Column(length = 4000) private String body;
    private String attachment;
    private boolean simulated;
    private Instant sentAt;

    protected EmailLog() {}

    public EmailLog(Long issueId, String recipient, String subject, String body, String attachment,
             boolean simulated, Instant sentAt) {
        this.issueId = issueId;
        this.recipient = recipient;
        this.subject = subject;
        this.body = body;
        this.attachment = attachment;
        this.simulated = simulated;
        this.sentAt = sentAt;
    }

    public Long getId() { return id; }
    public Long getIssueId() { return issueId; }
    public String getRecipient() { return recipient; }
    public String getSubject() { return subject; }
    public String getBody() { return body; }
    public String getAttachment() { return attachment; }
    public boolean isSimulated() { return simulated; }
    public Instant getSentAt() { return sentAt; }
}
