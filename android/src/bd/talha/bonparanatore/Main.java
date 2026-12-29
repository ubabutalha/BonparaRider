package bd.talha.bonparanatore;
import android.app.Activity;import android.content.Context;import android.graphics.Color;import android.hardware.*;import android.os.*;import android.view.*;import android.webkit.*;import android.speech.tts.TextToSpeech;import android.content.Intent;import java.util.Locale;
public class Main extends Activity implements SensorEventListener{
 private WebView w;private SensorManager sm;private Sensor sensor;private volatile float roll,zero;private volatile boolean live;private TextToSpeech tts;private volatile boolean voice;private float gx,gy,gz;private boolean first=true;
 public class Bridge{
  @JavascriptInterface public float tilt(){return roll-zero;}
  @JavascriptInterface public void calibrate(){zero=Math.max(-15f,Math.min(15f,roll));}
  @JavascriptInterface public boolean sensor(){return live;}
  @JavascriptInterface public void say(String t){try{if(voice&&tts!=null)tts.speak(t,TextToSpeech.QUEUE_FLUSH,null,"g");}catch(Exception e){}}
  @JavascriptInterface public void voices(){runOnUiThread(new Runnable(){public void run(){try{startActivity(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA));}catch(Exception e){try{startActivity(new Intent("com.android.settings.TTS_SETTINGS"));}catch(Exception x){}}}});}
  @JavascriptInterface public void vibrate(int ms){try{Vibrator v=(Vibrator)getSystemService(Context.VIBRATOR_SERVICE);if(v==null)return;if(Build.VERSION.SDK_INT>=26)v.vibrate(VibrationEffect.createOneShot(ms,VibrationEffect.DEFAULT_AMPLITUDE));else v.vibrate(ms);}catch(Exception e){}}
 }
 @Override protected void onCreate(Bundle b){super.onCreate(b);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  if(Build.VERSION.SDK_INT>=28){WindowManager.LayoutParams p=getWindow().getAttributes();p.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;getWindow().setAttributes(p);}
  make();sm=(SensorManager)getSystemService(SENSOR_SERVICE);if(sm!=null){sensor=sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);if(sensor==null)sensor=sm.getDefaultSensor(Sensor.TYPE_GRAVITY);}try{speech(null);}catch(Exception e){}hide();}
 private void speech(final String engine){tts=new TextToSpeech(getApplicationContext(),new TextToSpeech.OnInitListener(){public void onInit(int st){try{if(st==TextToSpeech.SUCCESS){for(Locale l:new Locale[]{new Locale("bn","BD"),new Locale("bn","IN"),new Locale("bn")}){int r=tts.setLanguage(l);if(r>=TextToSpeech.LANG_AVAILABLE){tts.setSpeechRate(1.05f);voice=true;return;}}}if(engine==null){tts.shutdown();speech("com.google.android.tts");}}catch(Exception e){}}},engine);}
 private void make(){w=new WebView(this);w.setBackgroundColor(Color.rgb(10,106,60));WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(true);s.setMediaPlaybackRequiresUserGesture(false);s.setTextZoom(100);s.setSupportZoom(false);
  w.setOverScrollMode(View.OVER_SCROLL_NEVER);w.setVerticalScrollBarEnabled(false);w.setLongClickable(false);w.addJavascriptInterface(new Bridge(),"Android");
  w.setWebViewClient(new WebViewClient(){@Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){v.destroy();make();return true;}});
  setContentView(w);w.loadUrl("file:///android_asset/index.html");}
 @SuppressWarnings("deprecation") private void hide(){getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)hide();}
 @Override protected void onResume(){super.onResume();if(tts!=null&&!voice)try{tts.shutdown();speech(null);}catch(Exception e){}w.onResume();if(sensor!=null)sm.registerListener(this,sensor,SensorManager.SENSOR_DELAY_GAME);w.evaluateJavascript("window.onShow&&onShow()",null);}
 @Override protected void onPause(){if(sensor!=null)sm.unregisterListener(this);w.evaluateJavascript("window.onHide&&onHide()",null);w.onPause();super.onPause();}
 @Override protected void onDestroy(){if(tts!=null)tts.shutdown();w.destroy();super.onDestroy();}
 @SuppressWarnings("deprecation") @Override public void onBackPressed(){w.evaluateJavascript("window.onBack?onBack():'exit'",new ValueCallback<String>(){public void onReceiveValue(String r){if(r==null||r.contains("exit")||r.equals("null"))finish();}});}
 @SuppressWarnings("deprecation") @Override public void onSensorChanged(SensorEvent e){float k=first?1f:.28f;first=false;gx+=(e.values[0]-gx)*k;gy+=(e.values[1]-gy)*k;gz+=(e.values[2]-gz)*k;float x=gx,y=gy,z=gz,sx,sy;switch(getWindowManager().getDefaultDisplay().getRotation()){case Surface.ROTATION_90:sx=-y;sy=x;break;case Surface.ROTATION_270:sx=y;sy=-x;break;case Surface.ROTATION_180:sx=-x;sy=-y;break;default:sx=x;sy=y;}
  float a=(float)Math.toDegrees(Math.atan2(-sx,Math.hypot(sy,z)));roll=a;live=true;}
 @Override public void onAccuracyChanged(Sensor s,int a){}
}
