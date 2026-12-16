package com.greennest.guesthouse.issue.service;

import com.greennest.guesthouse.issue.dto.IssueDtos.IssueForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.StatusForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.ForwardForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.HrResponseForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.IssueDto;
import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.files.service.FileStorage;
import com.greennest.guesthouse.issue.entity.EmailLog;
import com.greennest.guesthouse.issue.entity.Issue;
import com.greennest.guesthouse.issue.entity.IssueStatus;
import com.greennest.guesthouse.issue.repository.EmailLogRepository;
import com.greennest.guesthouse.issue.repository.IssueRepository;
import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Clock;
import java.util.List;

@Service
@Transactional
public class IssueService {
    private final IssueRepository issues;
    private final EmailLogRepository emails;
    private final HrMailer mailer;
    private final FileStorage files;
    private final Clock clock;

    public IssueService(IssueRepository issues, EmailLogRepository emails, HrMailer mailer, FileStorage files,
                 Clock clock) {
        this.issues = issues;
        this.emails = emails;
        this.mailer = mailer;
        this.files = files;
        this.clock = clock;
    }

    /** Admins see every issue; users see only their own. */
    @Transactional(readOnly = true)
    public List<IssueDto> list(User viewer) {
        List<Issue> found = viewer.getRole() == Role.ADMIN
                ? issues.findAllByOrderByCreatedAtDesc()
                : issues.findByReporterOrderByCreatedAtDesc(viewer);
        return found.stream().map(IssueDto::from).toList();
    }

    public IssueDto create(User reporter, IssueForm form, MultipartFile photo) {
        String stored = photo == null || photo.isEmpty() ? null : files.save(photo);
        Issue issue = issues.saveAndFlush(new Issue(reporter, form.category(), form.title().trim(),
                form.description().trim(), stored, form.occurredAt(), clock.instant()));
        return IssueDto.from(issue);
    }

    public IssueDto changeStatus(Long id, StatusForm form, User admin) {
        Issue issue = find(id);
        requireMove(issue, form.status());
        String note = form.note() == null ? "" : form.note().trim();
        if (form.status() == IssueStatus.FORWARDED_TO_HR) {
            throw ApiException.badRequest("Use \"Forward to HR\" so that the email is sent.");
        }
        if (form.status() == IssueStatus.RESOLVED) {
            if (note.isEmpty()) {
                throw ApiException.badRequest("Enter the resolution details.");
            }
            issue.setResolution(note);
        }
        issue.record(form.status(), note.isEmpty() ? "Status updated" : note, admin.getName(), clock.instant());
        return IssueDto.from(issue);
    }

    public IssueDto forwardToHr(Long id, ForwardForm form, User admin) {
        Issue issue = find(id);
        requireMove(issue, IssueStatus.FORWARDED_TO_HR);
        EmailLog email = mailer.send(issue, form.message());
        issue.record(IssueStatus.FORWARDED_TO_HR,
                "Emailed to " + email.getRecipient() + (email.isSimulated() ? " (simulated)" : ""),
                admin.getName(), clock.instant());
        return IssueDto.from(issue);
    }

    public IssueDto recordHrResponse(Long id, HrResponseForm form, User admin) {
        Issue issue = find(id);
        if (emails.findByIssueIdOrderBySentAtDesc(id).isEmpty()) {
            throw ApiException.conflict("Forward the issue to HR before recording a response.");
        }
        if (issue.getStatus() == IssueStatus.CLOSED) {
            throw ApiException.conflict("This issue is closed.");
        }
        issue.setHrResponse(form.response().trim());
        issue.record(issue.getStatus(), "HR replied: " + form.response().trim(), admin.getName(), clock.instant());
        return IssueDto.from(issue);
    }

    @Transactional(readOnly = true)
    public List<EmailLog> emails(Long issueId) {
        return emails.findByIssueIdOrderBySentAtDesc(issueId);
    }

    private void requireMove(Issue issue, IssueStatus target) {
        if (!issue.getStatus().next().contains(target)) {
            throw ApiException.conflict("An issue cannot move from " + issue.getStatus() + " to " + target + ".");
        }
    }

    private Issue find(Long id) {
        return issues.findById(id).orElseThrow(() -> ApiException.notFound("Issue not found."));
    }
}
