package io.github.drewsrob.kidswallet.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.net.Uri;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONException;

import java.io.IOException;
import java.util.Map;

import io.github.drewsrob.kidswallet.MainActivity;
import io.github.drewsrob.kidswallet.R;

public class KidsWalletWidgetProvider extends AppWidgetProvider {
    private static final String TAG = "KidsWalletWidget";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] widgetIds) {
        updateWidgets(context, manager, widgetIds);
    }

    @Override
    public void onDeleted(Context context, int[] widgetIds) {
        new WidgetDataManager(context).removeSelections(widgetIds);
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] widgetIds = manager.getAppWidgetIds(new ComponentName(context, KidsWalletWidgetProvider.class));
        updateWidgets(context, manager, widgetIds);
    }

    private static void updateWidgets(Context context, AppWidgetManager manager, int[] widgetIds) {
        if (widgetIds.length == 0) return;
        WidgetDataManager data = new WidgetDataManager(context);
        Map<String, WidgetDataManager.Child> children;
        try {
            children = data.readChildren();
        } catch (IOException | JSONException exception) {
            Log.e(TAG, "Could not read the wallet widget snapshot");
            for (int widgetId : widgetIds) {
                updateWidget(context, manager, widgetId, null, R.string.widget_error_loading);
            }
            return;
        }

        for (int widgetId : widgetIds) {
            String childId = data.getChildId(widgetId);
            updateWidget(context, manager, widgetId, childId == null ? null : children.get(childId),
                    childId == null ? R.string.widget_error_loading : R.string.widget_child_unavailable);
        }
    }

    static void updateWidget(Context context, AppWidgetManager manager, int widgetId,
                             WidgetDataManager.Child child, int status) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_kidswallet);
        Intent launch = new Intent(Intent.ACTION_MAIN, null, context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        boolean available = child != null;
        views.setViewVisibility(R.id.widget_child_name, available ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_balance, available ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_status, available ? View.GONE : View.VISIBLE);
        views.setTextViewText(R.id.widget_child_name, available ? child.name() : "");
        views.setTextViewText(R.id.widget_balance, available ? child.balance() : "");
        views.setImageViewBitmap(R.id.widget_gradient, available ? heroBackground(child) : null);
        if (child != null) {
            Uri uri = new Uri.Builder().scheme(context.getPackageName()).authority("widget")
                    .appendPath("wallet").appendQueryParameter("child", child.id()).build();
            launch.setAction(Intent.ACTION_VIEW).setData(uri);
            views.setTextColor(R.id.widget_child_name, child.textColor());
            views.setTextColor(R.id.widget_balance, child.textColor());
        } else {
            views.setTextViewText(R.id.widget_status, context.getString(status));
        }
        views.setOnClickPendingIntent(android.R.id.background, PendingIntent.getActivity(context, widgetId,
                launch, PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(widgetId, views);
    }

    private static Bitmap heroBackground(WidgetDataManager.Child child) {
        Bitmap bitmap = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        Paint paint = new Paint(Paint.DITHER_FLAG);
        // Stretch the radial gradient like the CSS hero's 130% × 110% ellipse.
        canvas.scale(96 * 1.3f, 96 * 1.1f);
        paint.setShader(new RadialGradient(0.15f / 1.3f, 0, 1, child.startColor(), child.endColor(),
                Shader.TileMode.CLAMP));
        canvas.drawRect(0, 0, 1, 1, paint);
        return bitmap;
    }
}
