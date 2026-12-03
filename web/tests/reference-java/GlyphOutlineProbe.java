import java.awt.Font;
import java.awt.font.FontRenderContext;
import java.awt.geom.PathIterator;
import java.io.File;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;

/*
 * Impressão digital do GlyphVector.getOutline do Java para cada caractere da Cloud Soft Bold, a 1000 pt
 * (1 pt = 1 unidade da fonte). Grava só hashes, nunca os contornos.
 * Uso (na pasta web/):
 *   java tests/reference-java/GlyphOutlineProbe.java public/assets/fonts/CloudSoft-Bold.otf tests/fixtures/java/glyph-outlines.json
 */
public class GlyphOutlineProbe {
    public static void main(String[] args) throws Exception {
        Font font = Font.createFont(Font.TRUETYPE_FONT, new File(args[0])).deriveFont(1000f);
        var context = new FontRenderContext(null, true, true);
        var sha = MessageDigest.getInstance("SHA-256");
        var json = new StringBuilder("{\n  \"fontSha256\": \"")
                .append(HexFormat.of().formatHex(sha.digest(Files.readAllBytes(Path.of(args[0])))))
                .append("\",\n  \"glyphs\": {");
        int count = 0;
        for (int code = 32; code <= 0xFFFF; code++) {
            if (!font.canDisplay(code)) continue;
            var shape = font.createGlyphVector(context, new String(Character.toChars(code))).getOutline(0, 0);
            var data = new StringBuilder();
            double[] c = new double[6];
            for (var i = shape.getPathIterator(null); !i.isDone(); i.next()) {
                int type = i.currentSegment(c);
                data.append("MLQCZ".charAt(type));
                int values = switch (type) {
                    case PathIterator.SEG_MOVETO, PathIterator.SEG_LINETO -> 2;
                    case PathIterator.SEG_QUADTO -> 4;
                    case PathIterator.SEG_CUBICTO -> 6;
                    default -> 0;
                };
                for (int k = 0; k < values; k++) {
                    if (k > 0) data.append(' ');
                    data.append(number(c[k]));
                }
            }
            String hash = HexFormat.of().formatHex(sha.digest(data.toString().getBytes(StandardCharsets.UTF_8)), 0, 8);
            json.append(count++ > 0 ? "," : "").append("\n    \"").append(code).append("\": \"")
                    .append(data.isEmpty() ? "" : hash).append('"');
        }
        Files.writeString(Path.of(args[1]), json.append("\n  }\n}\n").toString());
        System.out.println("caracteres " + count);
    }

    /** Mesmo formato do leitor TypeScript: até 3 casas, sem zeros à direita. */
    private static String number(double value) {
        double rounded = Math.round(value * 1000) / 1000.0;
        return rounded == 0 ? "0" : BigDecimal.valueOf(rounded).stripTrailingZeros().toPlainString();
    }
}
