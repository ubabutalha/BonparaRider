package bd.talha.bonparanatore;
import android.app.Activity;import android.content.Context;import android.graphics.Color;import android.hardware.*;import android.os.*;import android.view.*;import android.webkit.*;
public class Main extends Activity implements SensorEventListener{
 private WebView w;private SensorManager sm;private Sensor sensor;private volatile float roll,zero;private volatile int rot;
 public class Bridge{
  @JavascriptInterface public float tilt(){return roll-zero;}
  @JavascriptInterface public void calibrate(){zero=Math.max(-6f,Math.min(6f,roll));}
  @JavascriptInterface public void vibrate(int ms){try{Vibrator v=(Vibrator)getSystemService(Context.VIBRATOR_SERVICE);if(v==null)return;if(Build.VERSION.SDK_INT>=26)v.vibrate(VibrationEffect.createOneShot(ms,VibrationEffect.DEFAULT_AMPLITUDE));else v.vibrate(ms);}catch(Exception e){}}
 }
 @Override protected void onCreate(Bundle b){super.onCreate(b);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  if(Build.VERSION.SDK_INT>=28){WindowManager.LayoutParams p=getWindow().getAttributes();p.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;getWindow().setAttributes(p);}
  make();sm=(SensorManager)getSystemService(SENSOR_SERVICE);if(sm!=null){sensor=sm.getDefaultSensor(Sensor.TYPE_GRAVITY);if(sensor==null)sensor=sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);}hide();}
 private void make(){w=new WebView(this);w.setBackgroundColor(Color.rgb(10,106,60));WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(true);s.setMediaPlaybackRequiresUserGesture(false);s.setTextZoom(100);s.setSupportZoom(false);
  w.setOverScrollMode(View.OVER_SCROLL_NEVER);w.setVerticalScrollBarEnabled(false);w.setLongClickable(false);w.addJavascriptInterface(new Bridge(),"Android");
  w.setWebViewClient(new WebViewClient(){@Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){v.destroy();make();return true;}});
  setContentView(w);w.loadUrl("file:///android_asset/index.html");}
 @SuppressWarnings("deprecation") private void hide(){getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)hide();}
 @Override protected void onResume(){super.onResume();w.onResume();if(sensor!=null)sm.registerListener(this,sensor,SensorManager.SENSOR_DELAY_GAME);w.evaluateJavascript("window.onShow&&onShow()",null);}
 @Override protected void onPause(){if(sensor!=null)sm.unregisterListener(this);w.evaluateJavascript("window.onHide&&onHide()",null);w.onPause();super.onPause();}
 @Override protected void onDestroy(){w.destroy();super.onDestroy();}
 @SuppressWarnings("deprecation") @Override public void onBackPressed(){w.evaluateJavascript("window.onBack?onBack():'exit'",new ValueCallback<String>(){public void onReceiveValue(String r){if(r==null||r.contains("exit")||r.equals("null"))finish();}});}
 @SuppressWarnings("deprecation") @Override public void onSensorChanged(SensorEvent e){float x=e.values[0],y=e.values[1],z=e.values[2],sx,sy;switch(getWindowManager().getDefaultDisplay().getRotation()){case Surface.ROTATION_90:sx=-y;sy=x;break;case Surface.ROTATION_270:sx=y;sy=-x;break;case Surface.ROTATION_180:sx=-x;sy=-y;break;default:sx=x;sy=y;}
  float a=(float)Math.toDegrees(Math.atan2(-sx,Math.hypot(sy,z)));roll+=(a-roll)*.45f;}
 @Override public void onAccuracyChanged(Sensor s,int a){}
}
