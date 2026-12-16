package com.greennest.guesthouse.files.repository;

import com.greennest.guesthouse.files.entity.StoredFile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoredFileRepository extends JpaRepository<StoredFile, String> {}
