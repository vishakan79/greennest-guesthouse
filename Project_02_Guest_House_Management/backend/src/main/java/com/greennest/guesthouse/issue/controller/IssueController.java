package com.greennest.guesthouse.issue.controller;

import com.greennest.guesthouse.issue.dto.IssueDtos.IssueForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.StatusForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.ForwardForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.HrResponseForm;
import com.greennest.guesthouse.issue.dto.IssueDtos.IssueDto;
import com.greennest.guesthouse.issue.entity.EmailLog;
import com.greennest.guesthouse.issue.service.IssueService;
import com.greennest.guesthouse.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
public class IssueController {
    private final IssueService service;
    private final CurrentUser currentUser;

    public IssueController(IssueService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/api/issues")
    public List<IssueDto> list() { return service.list(currentUser.get()); }

    @PostMapping(value = "/api/issues", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public IssueDto create(@Valid @ModelAttribute IssueForm form,
                    @RequestParam(required = false) MultipartFile photo) {
        return service.create(currentUser.get(), form, photo);
    }

    @PostMapping("/api/admin/issues/{id}/status")
    public IssueDto status(@PathVariable Long id, @Valid @RequestBody StatusForm form) {
        return service.changeStatus(id, form, currentUser.get());
    }

    @PostMapping("/api/admin/issues/{id}/forward")
    public IssueDto forward(@PathVariable Long id, @Valid @RequestBody ForwardForm form) {
        return service.forwardToHr(id, form, currentUser.get());
    }

    @PostMapping("/api/admin/issues/{id}/hr-response")
    public IssueDto hrResponse(@PathVariable Long id, @Valid @RequestBody HrResponseForm form) {
        return service.recordHrResponse(id, form, currentUser.get());
    }

    @GetMapping("/api/admin/issues/{id}/emails")
    public List<EmailLog> emails(@PathVariable Long id) { return service.emails(id); }
}
