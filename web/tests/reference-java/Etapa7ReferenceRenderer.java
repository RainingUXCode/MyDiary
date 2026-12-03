package com.observernotes.tools;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.observernotes.ui.NotebookCanvas;
import com.observernotes.ui.assets.AssetCatalog;
import com.observernotes.ui.model.AchievementTier;
import com.observernotes.ui.model.PlayerModel;
import com.observernotes.ui.model.ScreenModel;
import com.observernotes.ui.model.TaskRowModel;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.atomic.AtomicLong;
import javax.imageio.ImageIO;

/** Conquistas e efeitos pelo NotebookCanvas do app, com relógio injetado; grava só o recorte de cada estado. */
public final class Etapa7ReferenceRenderer {
    private static final int W = 1397;
    private static final int H = 742;

    private Etapa7ReferenceRenderer() { }

    public static void main(String[] args) throws Exception {
        System.setProperty("java.awt.headless", "true");
        Path spec = Path.of(args[0]);
        Path fixtures = Path.of(args[1]);
        Path images = Path.of(args[2]);
        Files.createDirectories(images);
        JsonArray states = JsonParser.parseString(Files.readString(spec)).getAsJsonArray();
        for (JsonElement element : states) {
            JsonObject state = element.getAsJsonObject();
            JsonObject json = JsonParser.parseString(
                    Files.readString(fixtures.resolve(state.get("fixture").getAsString() + ".json"))).getAsJsonObject();
            if (state.has("tier")) {
                json.add("achievementTier", state.get("tier"));
                json.add("achievementState", state.get("state"));
            }
            if (state.has("achievementsOn")) {
                json.getAsJsonObject("views").add("achievementsOn", state.get("achievementsOn"));
            }
            JsonObject effect = state.has("effect") ? state.getAsJsonObject("effect") : null;
            String type = effect == null ? "" : effect.get("type").getAsString();
            TaskRowModel ghost = null;
            JsonArray tasks = json.getAsJsonArray("tasks");
            if (type.equals("completed")) {
                tasks.get(effect.get("task").getAsInt()).getAsJsonObject().addProperty("done", true);
            } else if (type.equals("deleted")) {
                ghost = new Gson().fromJson(tasks.remove(effect.get("slot").getAsInt()), TaskRowModel.class);
            }
            AtomicLong clock = new AtomicLong(1_000L);
            NotebookCanvas canvas = new NotebookCanvas(new AssetCatalog(), clock::get);
            canvas.setSize(W, H);
            canvas.setModel(new Gson().fromJson(json, ScreenModel.class));
            if (state.has("player")) {
                canvas.setPlayer(new Gson().fromJson(state.get("player"), PlayerModel.class));
            }
            paint(canvas);
            canvas.effects().clear();
            switch (type) {
                case "" -> { }
                case "star" -> canvas.effects().star(effect.get("n").getAsInt());
                case "medal" -> canvas.effects().medal(AchievementTier.valueOf(effect.get("tier").getAsString()));
                case "created" -> canvas.effects().taskCreated(
                        tasks.get(effect.get("task").getAsInt()).getAsJsonObject().get("id").getAsString());
                case "completed" -> canvas.effects().taskCompleted(
                        tasks.get(effect.get("task").getAsInt()).getAsJsonObject().get("id").getAsString());
                case "deleted" -> canvas.effects().taskDeleted(ghost, effect.get("slot").getAsInt());
                case "music" -> canvas.effects().musicState(effect.get("playing").getAsBoolean());
                default -> throw new IllegalArgumentException(type);
            }
            if (state.has("at")) {
                clock.addAndGet(state.get("at").getAsLong());
            }
            JsonArray c = state.getAsJsonArray("crop");
            BufferedImage crop = paint(canvas).getSubimage(c.get(0).getAsInt(), c.get(1).getAsInt(),
                    c.get(2).getAsInt(), c.get(3).getAsInt());
            ImageIO.write(crop, "png", images.resolve(state.get("id").getAsString() + ".png").toFile());
        }
        System.out.println("States=" + states.size());
        System.exit(0); // os temporizadores do Swing manteriam o processo aberto
    }

    private static BufferedImage paint(NotebookCanvas canvas) {
        BufferedImage image = new BufferedImage(W, H, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        canvas.paintScene(g, W, H);
        g.dispose();
        return image;
    }
}
