package com.greennest.guesthouse.issue.dto;

import com.greennest.guesthouse.issue.entity.Issue;
import com.greennest.guesthouse.issue.entity.IssueCategory;
import com.greennest.guesthouse.issue.entity.IssueStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class IssueDtos {
    private IssueDtos() {}

    public record IssueForm(
            @NotNull(message = "Choose a category") IssueCategory category,
            @NotBlank(message = "Title is required") @Size(min = 3, max = 100, message = "Use 3 to 100 characters")
            String title,
            @NotBlank(message = "Description is required")
            @Size(min = 10, max = 1500, message = "Use 10 to 1500 characters") String description,
            @NotNull(message = "Date and time are required")
            @PastOrPresent(message = "Date and time cannot be in the future") Instant occurredAt) {}

    public record StatusForm(@NotNull(message = "Choose a status") IssueStatus status,
                             @Size(max = 1500) String note) {}

    public record ForwardForm(@Size(max = 1000) String message) {}

    public record HrResponseForm(@NotBlank(message = "Enter the HR response") @Size(max = 1500) String response) {}

    public record EventDto(IssueStatus status, String note, String actor, Instant at) {}

    public record IssueDto(Long id, String code, Long reporterId, String reportedBy, String employeeId,
                           IssueCategory category, String title, String description, String photo,
                           Instant occurredAt, Instant createdAt, Instant updatedAt, IssueStatus status,
                           Set<IssueStatus> nextStatuses, String hrResponse, String resolution,
                           List<EventDto> history) {
        public static IssueDto from(Issue i) {
            return new IssueDto(i.getId(), i.code(), i.getReporter().getId(), i.getReporter().getName(),
                    i.getReporter().getEmployeeId(), i.getCategory(), i.getTitle(), i.getDescription(),
                    i.getPhoto(), i.getOccurredAt(), i.getCreatedAt(), i.getUpdatedAt(), i.getStatus(),
                    i.getStatus().next(), i.getHrResponse(), i.getResolution(),
                    i.getHistory().stream()
                            .map(e -> new EventDto(e.getStatus(), e.getNote(), e.getActor(), e.getHappenedAt()))
                            .toList());
        }
    }
}
