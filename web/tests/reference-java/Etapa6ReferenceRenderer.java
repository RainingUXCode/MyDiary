package com.observernotes.tools;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.observernotes.ui.NotebookCanvas;
import com.observernotes.ui.assets.AssetCatalog;
import com.observernotes.ui.model.PlayerModel;
import com.observernotes.ui.model.ScreenModel;
import com.observernotes.ui.widget.TextInput;
import java.awt.Graphics2D;
import java.awt.event.InputEvent;
import java.awt.event.KeyEvent;
import java.awt.event.MouseEvent;
import java.awt.image.BufferedImage;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.atomic.AtomicLong;
import javax.imageio.ImageIO;

/** Estados do player (rodapé e painel da playlist) pelo NotebookCanvas do app, com relógio injetado. */
public final class Etapa6ReferenceRenderer {
    private static final int W = 1397;
    private static final int H = 742;

    private Etapa6ReferenceRenderer() { }

    public static void main(String[] args) throws Exception {
        System.setProperty("java.awt.headless", "true");
        Path spec = Path.of(args[0]);
        Path fixtures = Path.of(args[1]);
        Path images = Path.of(args[2]);
        Files.createDirectories(images);
        Method handleKey = NotebookCanvas.class.getDeclaredMethod("handleKey", int.class, boolean.class, boolean.class);
        handleKey.setAccessible(true);
        JsonArray states = JsonParser.parseString(Files.readString(spec)).getAsJsonArray();
        for (JsonElement element : states) {
            JsonObject state = element.getAsJsonObject();
            JsonObject json = JsonParser.parseString(
                    Files.readString(fixtures.resolve(state.get("fixture").getAsString() + ".json"))).getAsJsonObject();
            if (state.has("editingId")) {
                json.getAsJsonObject("littleNotes").add("editingId", state.get("editingId"));
            }
            AtomicLong clock = new AtomicLong(1_000L);
            NotebookCanvas canvas = new NotebookCanvas(new AssetCatalog(), clock::get);
            canvas.setSize(W, H);
            canvas.setModel(new Gson().fromJson(json, ScreenModel.class));
            canvas.setPlayer(new Gson().fromJson(state.get("player"), PlayerModel.class));
            if (state.has("advance")) {
                paint(canvas); // a troca do rodapé começa aqui
                clock.addAndGet(state.get("advance").getAsLong());
            }
            for (JsonElement item : state.getAsJsonArray("ops")) {
                JsonArray op = item.getAsJsonArray();
                switch (op.get(0).getAsString()) {
                    case "move" -> mouse(canvas, MouseEvent.MOUSE_MOVED, op);
                    case "press" -> {
                        mouse(canvas, MouseEvent.MOUSE_MOVED, op);
                        mouse(canvas, MouseEvent.MOUSE_PRESSED, op);
                    }
                    case "release" -> mouse(canvas, MouseEvent.MOUSE_RELEASED, op);
                    case "tab" -> {
                        for (int i = 0; i < op.get(1).getAsInt(); i++) {
                            handleKey.invoke(canvas, KeyEvent.VK_TAB, false, false);
                        }
                    }
                    case "type" -> type(canvas.input(), op.get(1).getAsString());
                    case "noteType" -> {
                        canvas.noteInput().setFocused(true);
                        type(canvas.noteInput(), op.get(1).getAsString());
                    }
                    default -> throw new IllegalArgumentException(op.toString());
                }
            }
            ImageIO.write(paint(canvas), "png", images.resolve(state.get("id").getAsString() + "-" + W + "x" + H + ".png").toFile());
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

    private static void type(TextInput input, String text) {
        for (char c : text.toCharArray()) {
            input.type(c);
        }
    }

    private static void mouse(NotebookCanvas canvas, int id, JsonArray op) {
        int x = (int) Math.round(op.get(1).getAsDouble());
        int y = (int) Math.round(op.get(2).getAsDouble());
        boolean moved = id == MouseEvent.MOUSE_MOVED;
        canvas.dispatchEvent(new MouseEvent(canvas, id, 1_000L, moved ? 0 : InputEvent.BUTTON1_DOWN_MASK,
                x, y, moved ? 0 : 1, false, moved ? MouseEvent.NOBUTTON : MouseEvent.BUTTON1));
    }
}
