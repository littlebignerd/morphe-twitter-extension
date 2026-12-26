package app.template.patches.twitter.bookmarks

import app.morphe.patcher.Fingerprint
import app.morphe.patcher.extensions.InstructionExtensions.addInstructions
import app.morphe.patcher.patch.patch
import app.template.patches.shared.Constants.COMPATIBILITY_TWITTER

private const val EXTENSION_CLASS = "Lapp/template/extension/BookmarkExportExtension;"

/**
 * Fingerprint für die Bookmark-Timeline / Tweet-Sharing-Logik in X (com.twitter.android).
 * Hinweis: Da X seinen Bytecode obfuscated, muss der String/Methoden-Fingerprint ggf.
 * an die konkret verwendete X-APK-Version angepasst werden.
 */
internal object BookmarksTimelineFingerprint : Fingerprint(
    strings = listOf("bookmarks_timeline", "Bookmark")
)

@Suppress("unused")
val exportBookmarksPatch = patch(
    name = "Export Bookmarks for AI",
    description = "Fügt eine Funktion zum Kopieren/Exportieren von X-Lesezeichen im KI-Prompt-Format hinzu.",
    default = true
) {
    compatibleWith(COMPATIBILITY_TWITTER)

    extendWith("extensions/extension.mpe")

    execute {
        // Hook-Beispiel: Sobald der Fingerprint auf die Ziel-APK passt,
        // wird BookmarkExportExtension.copyFormattedBookmarks(context, text) aufgerufen.
        BookmarksTimelineFingerprint.method.addInstructions(
            0,
            """
                invoke-static {}, $EXTENSION_CLASS->onBookmarksLoaded()V
            """
        )
    }
}
