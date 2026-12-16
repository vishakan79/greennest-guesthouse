package com.greennest.guesthouse.issue.entity;

import java.util.Set;

public enum IssueStatus {
    SUBMITTED, UNDER_REVIEW, FORWARDED_TO_HR, IN_PROGRESS, RESOLVED, CLOSED;

    /** The workflow: which statuses an issue may move to from this one. */
    public Set<IssueStatus> next() {
        return switch (this) {
            case SUBMITTED -> Set.of(UNDER_REVIEW, FORWARDED_TO_HR, IN_PROGRESS);
            case UNDER_REVIEW -> Set.of(FORWARDED_TO_HR, IN_PROGRESS, RESOLVED);
            case FORWARDED_TO_HR -> Set.of(IN_PROGRESS, RESOLVED);
            case IN_PROGRESS -> Set.of(FORWARDED_TO_HR, RESOLVED);
            case RESOLVED -> Set.of(CLOSED, IN_PROGRESS);
            case CLOSED -> Set.of();
        };
    }
}
