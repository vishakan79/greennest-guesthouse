package com.greennest.guesthouse.files.controller;

import com.greennest.guesthouse.files.service.FileStorage;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class FileController {
    private final FileStorage storage;

    public FileController(FileStorage storage) { this.storage = storage; }

    @GetMapping("/api/files/{name}")
    public ResponseEntity<Resource> get(@PathVariable String name) {
        Resource file = storage.load(name);
        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(file).orElseThrow())
                .body(file);
    }
}
