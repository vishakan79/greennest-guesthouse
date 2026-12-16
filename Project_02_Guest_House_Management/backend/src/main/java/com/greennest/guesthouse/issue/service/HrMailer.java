package com.greennest.guesthouse.issue.service;

import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.files.service.FileStorage;
import com.greennest.guesthouse.issue.entity.EmailLog;
import com.greennest.guesthouse.issue.entity.Issue;
import com.greennest.guesthouse.issue.repository.EmailLogRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.format.DateTimeFormatter;

/** Builds the HR email. Sends it over SMTP when configured; otherwise only records it. */
@Component
public class HrMailer {
    private final ObjectProvider<JavaMailSender> sender;
    private final FileStorage files;
    private final EmailLogRepository log;
    private final Clock clock;
    private final String hrEmail;

    public HrMailer(ObjectProvider<JavaMailSender> sender, FileStorage files, EmailLogRepository log, Clock clock,
             @Value("${app.hr-email}") String hrEmail) {
        this.sender = sender;
        this.files = files;
        this.log = log;
        this.clock = clock;
        this.hrEmail = hrEmail;
    }

    public EmailLog send(Issue issue, String message) {
        String subject = "[Guest House] %s: %s".formatted(issue.code(), issue.getTitle());
        String body = body(issue, message);
        JavaMailSender mail = sender.getIfAvailable();
        if (mail != null) {
            deliver(mail, subject, body, issue.getPhoto());
        }
        return log.save(new EmailLog(issue.getId(), hrEmail, subject, body, issue.getPhoto(),
                mail == null, clock.instant()));
    }

    private String body(Issue issue, String message) {
        String reported = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a")
                .format(issue.getCreatedAt().atZone(clock.getZone()));
        return """
                Dear HR Team,

                %s

                Issue ID:          %s
                Reported By:       %s
                Employee ID:       %s
                Issue Category:    %s
                Issue Description: %s
                Reported Date:     %s
                Photograph:        %s

                Regards,
                Guest House Admin
                """.formatted(
                message == null || message.isBlank() ? "Please look into the following issue." : message.trim(),
                issue.code(), issue.getReporter().getName(), issue.getReporter().getEmployeeId(),
                issue.getCategory().label(), issue.getDescription(), reported,
                issue.getPhoto() == null ? "Not provided" : "Attached");
    }

    private void deliver(JavaMailSender mail, String subject, String body, String photo) {
        try {
            MimeMessage message = mail.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, photo != null);
            helper.setTo(hrEmail);
            helper.setSubject(subject);
            helper.setText(body);
            if (photo != null) {
                helper.addAttachment(photo, files.load(photo));
            }
            mail.send(message);
        } catch (MessagingException | MailException e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "The email could not be sent. Check the SMTP settings.");
        }
    }
}
