package io.github.drewsrob.kidswallet.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import org.json.JSONException;

import java.io.IOException;

import io.github.drewsrob.kidswallet.R;

public class WidgetConfigurationActivity extends AppCompatActivity {
    private static final String TAG = "KidsWalletWidget";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Intent intent = getIntent();
        int widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        Intent result = new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId);
        setResult(RESULT_CANCELED, result);

        AppWidgetManager manager = AppWidgetManager.getInstance(this);
        AppWidgetProviderInfo info = manager.getAppWidgetInfo(widgetId);
        if (!AppWidgetManager.ACTION_APPWIDGET_CONFIGURE.equals(intent.getAction()) || info == null
                || !new ComponentName(this, KidsWalletWidgetProvider.class).equals(info.provider)) {
            Log.w(TAG, "Ignoring invalid widget configuration request");
            finish();
            return;
        }

        WidgetDataManager data = new WidgetDataManager(this);
        AlertDialog.Builder dialog = new AlertDialog.Builder(this).setTitle(R.string.widget_config_title);
        try {
            WidgetDataManager.Child[] children = data.readChildren().values().toArray(new WidgetDataManager.Child[0]);
            if (children.length == 0) {
                dialog.setMessage(R.string.widget_config_no_children).setPositiveButton(android.R.string.ok, null);
            } else {
                String[] names = new String[children.length];
                for (int i = 0; i < children.length; i++) names[i] = children[i].name();
                dialog.setItems(names, (ignored, index) -> {
                    WidgetDataManager.Child child = children[index];
                    data.selectChild(widgetId, child.id());
                    KidsWalletWidgetProvider.updateWidget(this, manager, widgetId, child, 0);
                    setResult(RESULT_OK, result);
                }).setNegativeButton(android.R.string.cancel, null);
            }
        } catch (IOException | JSONException exception) {
            Log.e(TAG, "Could not read children for widget configuration");
            dialog.setMessage(R.string.widget_error_loading).setPositiveButton(android.R.string.ok, null);
        }
        dialog.setOnDismissListener(ignored -> finish()).show();
    }
}
