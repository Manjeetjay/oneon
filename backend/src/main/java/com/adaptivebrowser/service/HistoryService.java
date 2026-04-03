package com.adaptivebrowser.service;

import com.adaptivebrowser.model.CommandHistory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class HistoryService {

    private final CopyOnWriteArrayList<CommandHistory> entries = new CopyOnWriteArrayList<>();

    public List<CommandHistory> findAll() {
        return List.copyOf(entries);
    }

    public CommandHistory save(CommandHistory entry) {
        entries.add(0, entry);
        return entry;
    }
}
