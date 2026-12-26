package app.template.extension;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.widget.Toast;

import java.util.List;

public class BookmarkExportExtension {

    public static void onBookmarksLoaded() {
        // Einstiegspunkt für den Hook beim Laden der Lesezeichen-Timeline
    }

    public static void copyFormattedBookmarks(Context context, List<String> tweets) {
        if (context == null || tweets == null || tweets.isEmpty()) {
            return;
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Hier sind meine gespeicherten X-Lesezeichen.\n");
        sb.append("Bitte fasse die wichtigsten Themen zusammen, kategorisiere sie und hebe die spannendsten Erkenntnisse hervor:\n\n---\n\n");

        for (int i = 0; i < tweets.size(); i++) {
            sb.append("### ").append(i + 1).append(".\n");
            sb.append(tweets.get(i)).append("\n\n");
        }

        ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
        if (clipboard != null) {
            ClipData clip = ClipData.newPlainText("X Bookmarks for AI", sb.toString());
            clipboard.setPrimaryClip(clip);
            Toast.makeText(context, tweets.size() + " Lesezeichen für KI kopiert!", Toast.LENGTH_SHORT).show();
        }
    }
}
