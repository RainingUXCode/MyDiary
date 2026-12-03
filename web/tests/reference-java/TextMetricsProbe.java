import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.font.GlyphVector;
import java.awt.geom.Point2D;
import java.awt.geom.Rectangle2D;
import java.awt.image.BufferedImage;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Sonda de métricas de texto Java2D (somente leitura; não altera fontes nem produção).
 * Usa as mesmas dicas de NotebookCanvas.paintScene e o mesmo g.scale(S,S) de Surface.logical(),
 * e registra, para cada texto/tamanho/escala, as posições de glifo do GlyphVector, a largura de
 * getStringBounds, os limites visuais e as FontMetrics inteiras usadas por TextPainter.centerBaseline.
 *
 * Uso: java TextMetricsProbe <fonte.otf> <saida.json> <sidecar.texts.json>...
 */
public final class TextMetricsProbe {
    private TextMetricsProbe() { }

    private static final double[] SCALES = {1.0, Math.min(1920 / 1397.0, 1080 / 742.0), 0.75, 2.0};
    private static final double[] ROTATIONS = {2.2, -1.1, 0.8};

    public static void main(String[] args) throws Exception {
        Font base = Font.createFont(Font.TRUETYPE_FONT, new File(args[0]));
        Map<String, Float> entries = new LinkedHashMap<>();
        Pattern item = Pattern.compile("\"text\":\\s*\"((?:[^\"\\\\]|\\\\.)*)\"[^}]*?\"javaFontSize\":\\s*([0-9.]+)", Pattern.DOTALL);
        for (int i = 2; i < args.length; i++) {
            Matcher m = item.matcher(Files.readString(Path.of(args[i]), StandardCharsets.UTF_8));
            while (m.find()) {
                String text = unescape(m.group(1));
                float size = Float.parseFloat(m.group(2));
                entries.put(size + "\u0000" + text, size);
            }
        }
        StringBuilder out = new StringBuilder();
        out.append("{\n  \"javaVersion\": ").append(q(System.getProperty("java.version")))
                .append(",\n  \"scales\": [");
        for (int i = 0; i < SCALES.length; i++) out.append(i == 0 ? "" : ", ").append(num(SCALES[i]));
        out.append("],\n  \"strings\": [\n");
        boolean first = true;
        for (double s : SCALES) {
            for (var e : entries.entrySet()) {
                String text = e.getKey().substring(e.getKey().indexOf('\u0000') + 1);
                if (!first) out.append(",\n");
                first = false;
                out.append(measure(base.deriveFont(e.getValue()), text, s, 0));
            }
        }
        for (double angle : ROTATIONS) {
            for (var e : entries.entrySet()) {
                String text = e.getKey().substring(e.getKey().indexOf('\u0000') + 1);
                out.append(",\n").append(measure(base.deriveFont(e.getValue()), text, SCALES[1], angle));
            }
        }
        out.append("\n  ],\n  \"fontMetrics\": [\n");
        first = true;
        for (double s : SCALES) {
            for (int tenth = 80; tenth <= 480; tenth++) {
                float size = tenth / 10f;
                Graphics2D g = graphics(s, 0);
                FontMetrics fm = g.getFontMetrics(base.deriveFont(size));
                var lm = base.deriveFont(size).getLineMetrics("Mg", g.getFontRenderContext());
                if (!first) out.append(",\n");
                first = false;
                out.append("    {\"size\": ").append(num(size)).append(", \"scale\": ").append(num(s))
                        .append(", \"ascent\": ").append(fm.getAscent()).append(", \"descent\": ").append(fm.getDescent())
                        .append(", \"ascentFloat\": ").append(num(lm.getAscent())).append(", \"descentFloat\": ")
                        .append(num(lm.getDescent())).append("}");
                g.dispose();
            }
        }
        out.append("\n  ]\n}\n");
        Files.writeString(Path.of(args[1]), out.toString(), StandardCharsets.UTF_8);
    }

    private static Graphics2D graphics(double s, double angle) {
        Graphics2D g = new BufferedImage(4, 4, BufferedImage.TYPE_INT_ARGB).createGraphics();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);
        g.scale(s, s);
        if (angle != 0) g.rotate(Math.toRadians(angle));
        return g;
    }

    private static String measure(Font font, String text, double s, double angle) {
        Graphics2D g = graphics(s, angle);
        GlyphVector gv = font.createGlyphVector(g.getFontRenderContext(), text);
        StringBuilder positions = new StringBuilder();
        StringBuilder positionsY = new StringBuilder();
        for (int i = 0; i <= gv.getNumGlyphs(); i++) {
            Point2D p = gv.getGlyphPosition(i);
            positions.append(i == 0 ? "" : ", ").append(num(p.getX()));
            positionsY.append(i == 0 ? "" : ", ").append(num(p.getY()));
        }
        Rectangle2D bounds = font.getStringBounds(text, g.getFontRenderContext());
        Rectangle2D visual = gv.getVisualBounds();
        g.dispose();
        return "    {\"text\": " + q(text) + ", \"size\": " + num(font.getSize2D()) + ", \"scale\": " + num(s)
                + ", \"rotation\": " + num(angle) + ", \"positions\": [" + positions + "], \"positionsY\": [" + positionsY
                + "], \"stringBoundsWidth\": " + num(bounds.getWidth()) + ", \"visual\": {\"x\": " + num(visual.getX())
                + ", \"y\": " + num(visual.getY()) + ", \"width\": " + num(visual.getWidth()) + ", \"height\": "
                + num(visual.getHeight()) + "}}";
    }

    private static String num(double v) {
        return String.format(Locale.ROOT, "%.6f", v);
    }

    private static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 0x20) b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }

    private static String unescape(String s) {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char n = s.charAt(++i);
                if (n == 'u') { b.append((char) Integer.parseInt(s.substring(i + 1, i + 5), 16)); i += 4; }
                else b.append(n);
            } else b.append(c);
        }
        return b.toString();
    }
}
