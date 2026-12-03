package com.observernotes.persistence;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.observernotes.application.TaskService;
import com.observernotes.domain.AchievementLedger;
import com.observernotes.domain.DomainState;
import com.observernotes.domain.TaskBoard;
import com.observernotes.domain.TaskId;
import com.observernotes.domain.TaskView;
import com.observernotes.domain.event.DomainEvent;
import com.observernotes.domain.event.MilestoneUnlocked;
import com.observernotes.domain.event.TaskCompleted;
import com.observernotes.domain.event.TaskCreated;
import com.observernotes.domain.event.TaskDeleted;
import com.observernotes.domain.event.TaskUncompleted;
import com.observernotes.notes.LittleNote;
import com.observernotes.observer.SynchronousEventBus;
import com.observernotes.observer.impl.AchievementObserver;
import com.observernotes.observer.impl.CounterObserver;
import com.observernotes.observer.impl.HistoryEntry;
import com.observernotes.observer.impl.HistoryObserver;
import com.observernotes.settings.ObserverKind;
import com.observernotes.settings.ObserverPreferences;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

/** Gera fixtures usando os mappers e serviços Java reais; nenhum JSON de saída é escrito à mão. */
public final class FixtureGenerator {
    private static final Instant BASE = Instant.parse("2026-11-13T21:40:00Z");
    private FixtureGenerator() { }

    public static void main(String[] args) throws IOException {
        Path output = Path.of(args[0]);
        Files.createDirectories(output);
        Path data = Files.createTempDirectory("mydiary-java-fixtures-");
        try {
            UUID one = UUID.fromString("00000000-0000-4000-8000-000000000001");
            UUID two = UUID.fromString("00000000-0000-4000-8000-000000000002");
            TaskView a = new TaskView(new TaskId(one), "Ler capítulo", true, true);
            TaskView b = new TaskView(new TaskId(two), "Planejar semana", false, false);
            DomainState domain = new DomainState(List.of(a, b), List.of(a.id()));
            HistoryEntry h1 = new HistoryEntry(BASE.minusSeconds(1), HistoryEntry.Kind.COMPLETED, a.id(), a.title());
            HistoryEntry h2 = new HistoryEntry(BASE, HistoryEntry.Kind.CREATED, a.id(), a.title());
            AppSnapshot snapshot = new AppSnapshot(domain, List.of(h1, h2), 2);
            Clock fixed = Clock.fixed(BASE, ZoneOffset.UTC);
            new JsonStateRepository(data, new AtomicFileWriter(), fixed).save(snapshot);
            new JsonSettingsRepository(data, new AtomicFileWriter(), fixed).save(ObserverPreferences.allEnabled().with(ObserverKind.COUNTER, false));
            new JsonNotesRepository(data, new AtomicFileWriter(), fixed).save(List.of(
                    new LittleNote("note-1", "Ligar para a escola"),
                    new LittleNote("note-2", "Comprar caderno")));
            for (String name : List.of("state.json", "settings.json", "notes.json")) {
                Files.copy(data.resolve(name), output.resolve(name), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            }
            writeBackupExample(output);
            writeDifferential(output);
        } finally {
            try (var paths = Files.walk(data)) {
                for (Path path : paths.sorted(java.util.Comparator.reverseOrder()).toList()) Files.deleteIfExists(path);
            }
        }
    }

    private static void writeDifferential(Path output) throws IOException {
        JsonArray operations = new JsonArray();
        for (int i = 1; i <= 16; i++) addOperation(operations, "create", id(i), "Nota " + i);
        for (int i = 1; i <= 16; i++) addOperation(operations, "complete", id(i), null);
        addOperation(operations, "reopen", id(1), null);
        addOperation(operations, "delete", id(16), null);

        AtomicInteger sequence = new AtomicInteger(1);
        TaskBoard board = new TaskBoard(() -> UUID.fromString(id(sequence.getAndIncrement())));
        AchievementLedger ledger = new AchievementLedger();
        SynchronousEventBus<DomainEvent> bus = new SynchronousEventBus<>();
        TaskService service = new TaskService(board, ledger, bus, Clock.fixed(BASE, ZoneOffset.UTC));
        HistoryObserver history = new HistoryObserver();
        CounterObserver counter = new CounterObserver();
        AchievementObserver achievements = new AchievementObserver();
        List<DomainEvent> events = new ArrayList<>();
        bus.subscribe(event -> { events.add(event); history.onEvent(event); counter.onEvent(event); achievements.onEvent(event); });
        for (var element : operations) {
            JsonObject operation = element.getAsJsonObject();
            TaskId taskId = new TaskId(UUID.fromString(operation.get("id").getAsString()));
            switch (operation.get("op").getAsString()) {
                case "create" -> service.createTask(operation.get("title").getAsString());
                case "complete" -> service.complete(taskId);
                case "reopen" -> service.uncomplete(taskId);
                case "delete" -> service.delete(taskId);
                default -> throw new IllegalStateException("operação desconhecida");
            }
        }
        JsonObject result = new JsonObject();
        result.add("tasks", tasks(service.domainState()));
        result.add("scoredTaskIds", strings(service.domainState().scoredTaskIds().stream().map(TaskId::toString).toList()));
        result.addProperty("completedCount", service.completedCount());
        result.addProperty("totalScored", service.achievements().totalScored());
        result.add("history", history(history.entries()));
        JsonArray eventArray = new JsonArray(); events.forEach(event -> eventArray.add(event(event)));
        result.add("events", eventArray);
        JsonObject route = new JsonObject(); route.add("operations", operations); route.add("expected", result);
        Files.writeString(output.resolve("differential-route.json"), route.toString() + System.lineSeparator());
    }

    private static void writeBackupExample(Path output) throws IOException {
        JsonObject documents = new JsonObject();
        documents.add("state", JsonParser.parseString(Files.readString(output.resolve("state.json"))));
        documents.add("settings", JsonParser.parseString(Files.readString(output.resolve("settings.json"))));
        documents.add("notes", JsonParser.parseString(Files.readString(output.resolve("notes.json"))));
        JsonObject envelope = new JsonObject();
        envelope.addProperty("format", "mydiary-backup");
        envelope.addProperty("formatVersion", 1);
        envelope.addProperty("exportedAt", BASE.toString());
        envelope.add("documents", documents);
        JsonArray names = new JsonArray(); names.add("trilha-local.ogg");
        envelope.add("addedMusicNames", names);
        Gson gson = new GsonBuilder().setPrettyPrinting().disableHtmlEscaping().create();
        Files.writeString(output.resolve("backup-envelope.example.json"), gson.toJson(envelope) + System.lineSeparator());
    }

    private static JsonObject event(DomainEvent event) {
        JsonObject json = new JsonObject();
        if (event instanceof TaskCreated e) { json.addProperty("type", "TaskCreated"); task(json, e.task()); json.addProperty("occurredAt", e.occurredAt().toString()); }
        else if (event instanceof TaskCompleted e) { json.addProperty("type", "TaskCompleted"); task(json, e.task()); json.addProperty("firstCompletion", e.firstCompletion()); json.addProperty("occurredAt", e.occurredAt().toString()); }
        else if (event instanceof TaskUncompleted e) { json.addProperty("type", "TaskUncompleted"); task(json, e.task()); json.addProperty("occurredAt", e.occurredAt().toString()); }
        else if (event instanceof TaskDeleted e) { json.addProperty("type", "TaskDeleted"); task(json, e.task()); json.addProperty("occurredAt", e.occurredAt().toString()); }
        else if (event instanceof MilestoneUnlocked e) { json.addProperty("type", "MilestoneUnlocked"); json.addProperty("milestone", e.milestone().name()); json.addProperty("totalScored", e.totalScored()); json.addProperty("cause", e.cause().toString()); json.addProperty("occurredAt", e.occurredAt().toString()); }
        return json;
    }
    private static JsonArray tasks(DomainState state) { JsonArray a = new JsonArray(); state.tasks().forEach(t -> { JsonObject o = new JsonObject(); task(o, t); a.add(o); }); return a; }
    private static void task(JsonObject o, TaskView t) { o.addProperty("id", t.id().toString()); o.addProperty("title", t.title()); o.addProperty("completed", t.completed()); o.addProperty("scored", t.scored()); }
    private static JsonArray history(List<HistoryEntry> entries) { JsonArray a = new JsonArray(); entries.forEach(h -> { JsonObject o = new JsonObject(); o.addProperty("at", h.at().toString()); o.addProperty("kind", h.kind().name()); o.addProperty("taskId", h.taskId().toString()); o.addProperty("taskTitle", h.taskTitle()); a.add(o); }); return a; }
    private static JsonArray strings(List<String> values) { JsonArray a = new JsonArray(); values.forEach(a::add); return a; }
    private static void addOperation(JsonArray out, String op, String id, String title) { JsonObject item = new JsonObject(); item.addProperty("op", op); item.addProperty("id", id); if (title != null) item.addProperty("title", title); out.add(item); }
    private static String id(int value) { return String.format("00000000-0000-4000-8000-%012d", value); }
}
