package com.observernotes.tools;

import com.google.gson.GsonBuilder;
import com.observernotes.ui.NotebookCanvas;
import com.observernotes.ui.Fonts;
import com.observernotes.ui.TextPainter;
import com.observernotes.ui.assets.AssetCatalog;
import com.observernotes.ui.model.AchievementTier;
import com.observernotes.ui.model.HistoryRowModel;
import com.observernotes.ui.model.LittleNotesModel;
import com.observernotes.ui.model.ObserverCardModel;
import com.observernotes.ui.model.PanelMode;
import com.observernotes.ui.model.ScreenModel;
import com.observernotes.ui.model.TaskRowModel;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import javax.imageio.ImageIO;

/** Gera ScreenModel e PNGs por meio do mesmo NotebookCanvas.paintScene do app. */
public final class Etapa4ReferenceRenderer {
    private record State(String id, ScreenModel model) { }
    private record TextMetric(String region, String text, String role, int requestedSize, double javaFontSize, double javaWidth) { }

    private Etapa4ReferenceRenderer() { }

    public static void main(String[] args) throws Exception {
        System.setProperty("java.awt.headless", "true");
        Path fixtures = Path.of(args[0]);
        Path images = Path.of(args[1]);
        Files.createDirectories(fixtures);
        Files.createDirectories(images);
        List<State> states = states();
        var gson = new GsonBuilder().setPrettyPrinting().create();
        Files.writeString(fixtures.resolve("default-empty.json"), gson.toJson(ScreenModel.empty()) + "\n");
        BufferedImage metricsImage = new BufferedImage(1, 1, BufferedImage.TYPE_INT_ARGB);
        Graphics2D metrics = metricsImage.createGraphics();
        metrics.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Fonts fonts = Fonts.load();
        for (State state : states) {
            Files.writeString(fixtures.resolve(state.id() + ".json"), gson.toJson(state.model()) + "\n");
            Files.writeString(fixtures.resolve(state.id() + ".texts.json"), gson.toJson(textMetrics(state.model(), metrics, fonts)) + "\n");
            for (int[] size : new int[][] {{1397, 742}, {1920, 1080}}) {
                int w = size[0], h = size[1];
                NotebookCanvas canvas = new NotebookCanvas(new AssetCatalog());
                canvas.setSize(w, h);
                canvas.setModel(state.model());
                BufferedImage image = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
                Graphics2D g = image.createGraphics();
                canvas.paintScene(g, w, h);
                g.dispose();
                String file = state.id() + "-" + w + "x" + h + ".png";
                ImageIO.write(image, "png", images.resolve(file).toFile());
            }
        }
        metrics.dispose();
        System.out.println("States=" + states.size() + "; PNGs=" + (states.size() * 2));
    }

    private static List<State> states() {
        List<State> states = new ArrayList<>();
        for (PanelMode mode : PanelMode.values()) {
            ScreenModel sample = MockupSample.screen(mode);
            states.add(new State(mode.name().toLowerCase() + "-notes-max", copy(sample, mode,
                    sample.tasks(), sample.observers(), sample.history(), notes(), "16/16 marcos", "todas desbloqueadas", AchievementTier.MAX)));
        }

        ScreenModel tasks = MockupSample.screen(PanelMode.TASKS);
        List<TaskRowModel> six = List.of(
                new TaskRowModel("t1", "Concluída: revisar o caderno", true),
                new TaskRowModel("t2", "Planejar a próxima semana", false),
                new TaskRowModel("t3", "Uma tarefa com um título longo que precisa terminar em reticências", true),
                new TaskRowModel("t4", "Enviar os apontamentos", false),
                new TaskRowModel("t5", "Ler as anotações", true),
                new TaskRowModel("t6", "Preparar um resumo", false));
        states.add(new State("tasks-six", copy(tasks, PanelMode.TASKS, six, tasks.observers(), tasks.history(), notes(),
                "Conquistas", "algumas ainda", AchievementTier.BRONZE)));

        ScreenModel observers = MockupSample.screen(PanelMode.OBSERVERS);
        List<ObserverCardModel> off = new ArrayList<>(observers.observers());
        ObserverCardModel first = off.get(0);
        off.set(0, new ObserverCardModel(first.key(), first.icon(), first.title(), first.description(), false));
        states.add(new State("observers-one-off", copy(observers, PanelMode.OBSERVERS, observers.tasks(), off,
                observers.history(), notes(), "Conquistas", "algumas ainda", AchievementTier.BRONZE)));

        ScreenModel intermediate = MockupSample.screen(PanelMode.TASKS);
        states.add(new State("notes-partial", copy(intermediate, PanelMode.TASKS, intermediate.tasks(),
                intermediate.observers(), intermediate.history(), new LittleNotesModel(List.of(
                        new LittleNotesModel.Item("note-1", "Lembrar de celebrar as pequenas vitórias.")), ""),
                "Conquistas", "4/16 marcos", AchievementTier.BRONZE)));

        return states;
    }

    private static LittleNotesModel notes() {
        return new LittleNotesModel(List.of(
                new LittleNotesModel.Item("note-1", "Você está indo muito bem!"),
                new LittleNotesModel.Item("note-2", "Respire fundo e continue."),
                new LittleNotesModel.Item("note-3", "Pequenos passos também contam.")), "");
    }

    private static List<TextMetric> textMetrics(ScreenModel m, Graphics2D g, Fonts fonts) {
        List<TextMetric> out = new ArrayList<>();
        add(out, g, "logo-observer", "Observer", "display", 42, fonts.display(42));
        add(out, g, "logo-notes", "Notes", "display", 31, fonts.display(31));
        add(out, g, "nav-list", "LIST", "display", 27, fonts.display(27.9f));
        add(out, g, "nav-observers", "ALERTS", "display", 26, fonts.display(26));
        add(out, g, "nav-history", "RECORD", "display", 24, fonts.display(24));
        add(out, g, "input-placeholder", "Escreva uma nova tarefa...", "secondary", 25, fonts.secondary(25));
        add(out, g, "add-button", "+ ADD", "display", 32, fonts.display(32));
        String panelTitle = m.mode().title();
        add(out, g, "main-ribbon", panelTitle, "display", 31, fonts.display(panelTitle.length() > 10 ? 29 : 31));
        if (m.mode() == PanelMode.TASKS) {
            add(out, g, "task-page", "1/1", "display", 28, fonts.display(28));
            for (int i = 0; i < m.tasks().size(); i++) add(out, g, "task-" + (i + 1), m.tasks().get(i).title(), "body", 26, fonts.body(26));
        } else if (m.mode() == PanelMode.OBSERVERS) {
            for (int i = 0; i < m.observers().size(); i++) {
                var o = m.observers().get(i);
                add(out, g, "observer-title-" + (i + 1), o.title(), "display", 22, fonts.display(22));
                add(out, g, "observer-description-" + (i + 1), o.description(), "body", 18, fonts.body(18));
            }
        } else {
            add(out, g, "history-clear", "CLEAR", "display", 24, fonts.display(24));
            for (int i = 0; i < m.history().size(); i++) {
                add(out, g, "history-time-" + (i + 1), m.history().get(i).time(), "body", 18, fonts.body(18));
                add(out, g, "history-text-" + (i + 1), m.history().get(i).text(), "body", 22, fonts.body(22));
            }
        }
        add(out, g, "summary-ribbon", "Resumo", "display", 31, fonts.display(31));
        add(out, g, "counter", m.views().done() + " de " + m.views().total(), "display", 28, fonts.display(28));
        add(out, g, "summary-tasks", "tarefas", "body", 26, fonts.body(26));
        add(out, g, "summary-completed", "concluídas", "body", 26, fonts.body(26));
        add(out, g, "notes-title", "Little Notes", "body", 25, fonts.body(25));
        add(out, g, "notes-count", m.littleNotes().items().size() + (m.littleNotes().items().size() == 1 ? " bilhetinho" : " bilhetinhos"), "secondary", 20, fonts.secondary(20));
        for (int i = 0; i < m.littleNotes().items().size(); i++) add(out, g, "note-" + (i + 1), m.littleNotes().items().get(i).text(), "body", 17, fonts.body(17));
        add(out, g, "achievement-title", m.achievementLabel(), "body", 25, fonts.body(25));
        add(out, g, "achievement-state", m.achievementState(), "secondary", 20, fonts.secondary(20));
        add(out, g, "footer", m.footerMessage(), "body", 23, fonts.body(23));
        return out;
    }

    private static void add(List<TextMetric> out, Graphics2D g, String region, String text, String role, int size, java.awt.Font font) {
        out.add(new TextMetric(region, text, role, size, font.getSize2D(), TextPainter.width(g, text, font)));
    }

    private static ScreenModel copy(ScreenModel base, PanelMode mode, List<TaskRowModel> tasks,
            List<ObserverCardModel> observers, List<HistoryRowModel> history, LittleNotesModel notes,
            String achievementLabel, String achievementState, AchievementTier tier) {
        int done = (int) tasks.stream().filter(TaskRowModel::done).count();
        return new ScreenModel(mode, tasks, observers, history, notes, achievementLabel, achievementState,
                tier, base.footerMessage(), base.newAchievement(),
                new ScreenModel.ObserverViews(true, true, done, tasks.size(), true),
                ScreenModel.Feedback.NONE, 0, ScreenModel.TaskPages.single(tasks.size()));
    }
}
