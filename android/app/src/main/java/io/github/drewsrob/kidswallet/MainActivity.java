package io.github.drewsrob.kidswallet;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

import io.github.drewsrob.kidswallet.widget.KidsWalletWidgetsPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(KidsWalletWidgetsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
