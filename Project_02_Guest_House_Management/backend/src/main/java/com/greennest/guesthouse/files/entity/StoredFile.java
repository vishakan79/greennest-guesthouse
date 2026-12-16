package com.greennest.guesthouse.files.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** An uploaded photo, kept in the database so it survives redeploys on hosts with no permanent disk. */
@Entity
@Table(name = "stored_file")
public class StoredFile {
    @Id private String name;
    @Column(length = 6 * 1024 * 1024, nullable = false) private byte[] content;

    protected StoredFile() {}

    public StoredFile(String name, byte[] content) {
        this.name = name;
        this.content = content;
    }

    public byte[] getContent() { return content; }
}
