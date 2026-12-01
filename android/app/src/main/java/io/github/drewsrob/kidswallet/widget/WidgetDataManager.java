package io.github.drewsrob.kidswallet.widget;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.util.AtomicFile;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

final class WidgetDataManager {
    private static final Object SNAPSHOT_LOCK = new Object();
    private final AtomicFile snapshot;
    private final SharedPreferences selections;

    record Child(String id, String name, String balance, int startColor, int endColor, int textColor) {}

    WidgetDataManager(Context context) {
        snapshot = new AtomicFile(new File(context.getNoBackupFilesDir(), "wallet-widget.json"));
        selections = context.getSharedPreferences("widget_selections", Context.MODE_PRIVATE);
    }

    Map<String, Child> readChildren() throws IOException, JSONException {
        synchronized (SNAPSHOT_LOCK) {
            try {
                return parseChildren(new JSONArray(new String(snapshot.readFully(), StandardCharsets.UTF_8)));
            } catch (FileNotFoundException exception) {
                if (snapshot.getBaseFile().exists()) throw exception;
                return Collections.emptyMap();
            }
        }
    }

    void saveChildren(JSONArray data) throws IOException, JSONException {
        JSONArray children = new JSONArray();
        for (int i = 0; i < data.length(); i++) {
            JSONObject row = data.getJSONObject(i);
            children.put(new JSONObject()
                    .put("id", row.getString("id"))
                    .put("name", row.getString("name"))
                    .put("balance", row.getString("balance"))
                    .put("startColor", Color.parseColor(row.getString("startColor")))
                    .put("endColor", Color.parseColor(row.getString("endColor")))
                    .put("textColor", Color.parseColor(row.getString("textColor"))));
        }
        parseChildren(children);
        byte[] bytes = children.toString().getBytes(StandardCharsets.UTF_8);
        synchronized (SNAPSHOT_LOCK) {
            FileOutputStream stream = snapshot.startWrite();
            try {
                stream.write(bytes);
                snapshot.finishWrite(stream);
            } catch (IOException exception) {
                snapshot.failWrite(stream);
                throw exception;
            }
        }
    }

    private static Map<String, Child> parseChildren(JSONArray data) throws JSONException {
        Map<String, Child> children = new LinkedHashMap<>();
        for (int i = 0; i < data.length(); i++) {
            JSONObject row = data.getJSONObject(i);
            Child child = new Child(row.getString("id"), row.getString("name"), row.getString("balance"),
                    row.getInt("startColor"), row.getInt("endColor"), row.getInt("textColor"));
            if (child.id().isEmpty() || child.balance().isEmpty() || children.putIfAbsent(child.id(), child) != null) {
                throw new JSONException("Invalid widget child snapshot");
            }
        }
        return children;
    }

    String getChildId(int widgetId) {
        return selections.getString(String.valueOf(widgetId), null);
    }

    void selectChild(int widgetId, String childId) {
        selections.edit().putString(String.valueOf(widgetId), childId).apply();
    }

    void removeSelections(int[] widgetIds) {
        SharedPreferences.Editor editor = selections.edit();
        for (int widgetId : widgetIds) editor.remove(String.valueOf(widgetId));
        editor.apply();
    }
}
