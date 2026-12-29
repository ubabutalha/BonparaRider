package bd.talha.bonparanatore;
import android.content.*;import android.database.*;import android.net.Uri;import android.os.ParcelFileDescriptor;import java.io.*;
/* lends single files from the app's own cache to the share sheet and the installer */
public class Files extends ContentProvider{
 static File dir(Context c){File d=new File(c.getCacheDir(),"out");d.mkdirs();return d;}
 static File put(Context c,String name,byte[] b)throws IOException{File f=new File(dir(c),name.replaceAll("[^A-Za-z0-9._-]","_"));OutputStream o=new FileOutputStream(f);o.write(b);o.close();return f;}
 static Uri uri(Context c,File f){return Uri.parse("content://"+c.getPackageName()+".files/"+f.getName());}
 private File at(Uri u)throws FileNotFoundException{String n=u.getLastPathSegment();if(n==null||n.contains("/")||n.contains(".."))throw new FileNotFoundException();File f=new File(dir(getContext()),n);if(!f.exists())throw new FileNotFoundException();return f;}
 @Override public boolean onCreate(){return true;}
 @Override public ParcelFileDescriptor openFile(Uri u,String m)throws FileNotFoundException{return ParcelFileDescriptor.open(at(u),ParcelFileDescriptor.MODE_READ_ONLY);}
 @Override public String getType(Uri u){String n=String.valueOf(u.getLastPathSegment());return n.endsWith(".apk")?"application/vnd.android.package-archive":n.endsWith(".mp4")?"video/mp4":n.endsWith(".webm")?"video/webm":"image/jpeg";}
 @Override public Cursor query(Uri u,String[] p,String s,String[] a,String o){MatrixCursor c=new MatrixCursor(new String[]{"_display_name","_size"});try{File f=at(u);c.addRow(new Object[]{f.getName(),f.length()});}catch(Exception e){}return c;}
 @Override public Uri insert(Uri u,ContentValues v){return null;}@Override public int delete(Uri u,String s,String[] a){return 0;}@Override public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
