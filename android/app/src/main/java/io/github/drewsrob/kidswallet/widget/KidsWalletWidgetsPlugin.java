package io.github.drewsrob.kidswallet.widget;

import android.content.Context;

import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;

import java.io.IOException;

@CapacitorPlugin(name = "KidsWalletWidgets")
public class KidsWalletWidgetsPlugin extends Plugin {
    @PluginMethod
    public void publishSnapshot(PluginCall call) {
        JSArray children = call.getArray("children");
        if (children == null) {
            call.reject("Missing widget snapshot");
            return;
        }

        Context context = getContext();
        try {
            new WidgetDataManager(context).saveChildren(children);
        } catch (IOException | JSONException | IllegalArgumentException exception) {
            call.reject("Could not save widget snapshot");
            return;
        }
        getActivity().runOnUiThread(() -> KidsWalletWidgetProvider.refreshAll(context));
        call.resolve();
    }
}
