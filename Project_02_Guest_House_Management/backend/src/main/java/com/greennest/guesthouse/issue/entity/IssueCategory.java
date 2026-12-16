package com.greennest.guesthouse.issue.entity;

public enum IssueCategory {
    ELECTRICAL("Electrical"), PLUMBING("Plumbing"), CLEANING("Cleaning"),
    WASHING_MACHINE("Washing Machine"), FURNITURE("Furniture"), OTHER("Other");

    private final String label;

    IssueCategory(String label) { this.label = label; }

    public String label() { return label; }
}
