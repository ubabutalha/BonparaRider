package bd.talha.bonparanatore;
import java.net.*;import java.util.*;import java.util.concurrent.*;
/* Small messages between phones on one hotspot or Wi-Fi. No internet, no server: the host listens on one port, the others find it by asking around.
   Only addresses inside the local network are ever used. */
public class Net{
 public static final int PORT=47717;static final int MAX=6000;
 private volatile DatagramSocket s;private final ConcurrentLinkedQueue<String> in=new ConcurrentLinkedQueue<String>();private volatile int n;
 public interface Binder{void bind(DatagramSocket s);}
 public synchronized boolean open(boolean host,Binder b){close();try{DatagramSocket q=new DatagramSocket(null);q.setReuseAddress(true);q.setBroadcast(true);if(!host&&b!=null)try{b.bind(q);}catch(Exception e){}q.bind(new InetSocketAddress(host?PORT:0));try{q.setReceiveBufferSize(262144);q.setTrafficClass(0x10);}catch(Exception e){}s=q;in.clear();n=0;final DatagramSocket k=q;Thread t=new Thread(new Runnable(){public void run(){loop(k);}},"net");t.setDaemon(true);t.start();return true;}catch(Exception e){return false;}}
 public synchronized void close(){DatagramSocket q=s;s=null;if(q!=null)q.close();}
 private void loop(DatagramSocket q){byte[] b=new byte[MAX];while(s==q){try{DatagramPacket p=new DatagramPacket(b,b.length);q.receive(p);InetAddress a=p.getAddress();if(!near(a)||n>400)continue;String m=new String(b,0,p.getLength(),"UTF-8");if(m.length()<2||m.charAt(0)!='['||m.indexOf('\n')>=0)continue;in.add(a.getHostAddress()+":"+p.getPort()+" "+m);n++;}catch(Exception e){if(s!=q)return;try{Thread.sleep(20);}catch(Exception x){}}}}
 static boolean near(InetAddress a){return a instanceof Inet4Address&&(a.isSiteLocalAddress()||a.isLinkLocalAddress()||a.isLoopbackAddress());}
 public String poll(){StringBuilder o=new StringBuilder();String m;int k=0;while(k++<120&&(m=in.poll())!=null){n--;o.append(m).append('\n');}return o.toString();}
 public void send(String to,String m){DatagramSocket q=s;if(q==null||m.length()>MAX)return;try{byte[] d=m.getBytes("UTF-8");if(d.length>MAX)return;if(to.equals("*")){for(InetAddress a:around())try{q.send(new DatagramPacket(d,d.length,a,PORT));}catch(Exception e){}return;}
  int i=to.lastIndexOf(':');String h=to.substring(0,i);if(!h.matches("[0-9.]+"))return;InetAddress a=InetAddress.getByName(h);if(near(a))q.send(new DatagramPacket(d,d.length,a,Integer.parseInt(to.substring(i+1))));}catch(Exception e){}}
 /* everybody on the network at once, and also the first address, which is the phone that shares its hotspot */
 static List<InetAddress> around(){LinkedHashSet<InetAddress> L=new LinkedHashSet<InetAddress>();try{for(Enumeration<NetworkInterface> e=NetworkInterface.getNetworkInterfaces();e.hasMoreElements();){NetworkInterface f=e.nextElement();if(!f.isUp()||f.isLoopback())continue;for(InterfaceAddress x:f.getInterfaceAddresses()){InetAddress a=x.getAddress();if(!near(a))continue;if(x.getBroadcast()!=null)L.add(x.getBroadcast());byte[] b=a.getAddress().clone();b[3]=1;L.add(InetAddress.getByAddress(b));}}}catch(Exception e){}try{L.add(InetAddress.getByName("255.255.255.255"));}catch(Exception e){}return new ArrayList<InetAddress>(L);}
}
