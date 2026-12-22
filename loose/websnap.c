#include <gtk/gtk.h>
#include <webkit2/webkit2.h>
static const char *out;
static void snap(GObject *source, GAsyncResult *res, gpointer data){
  GError *err=NULL; cairo_surface_t *surf=webkit_web_view_get_snapshot_finish(WEBKIT_WEB_VIEW(source),res,&err);
  if(!surf){g_printerr("snapshot failed: %s\n",err?err->message:"unknown"); if(err)g_error_free(err); gtk_main_quit(); return;}
  cairo_status_t st=cairo_surface_write_to_png(surf,out);
  if(st!=CAIRO_STATUS_SUCCESS)g_printerr("save failed: %s\n",cairo_status_to_string(st));
  cairo_surface_destroy(surf); gtk_main_quit();
}
static void loaded(WebKitWebView *view, WebKitLoadEvent ev, gpointer data){
  if(ev==WEBKIT_LOAD_FINISHED){webkit_web_view_get_snapshot(view,WEBKIT_SNAPSHOT_REGION_FULL_DOCUMENT,WEBKIT_SNAPSHOT_OPTIONS_NONE,NULL,snap,NULL);}
}
int main(int argc,char **argv){ if(argc<5)return 2; out=argv[2]; gtk_init(&argc,&argv); GtkWidget *win=gtk_window_new(GTK_WINDOW_TOPLEVEL); gtk_window_set_default_size(GTK_WINDOW(win), atoi(argv[3]), atoi(argv[4])); WebKitWebView *view=WEBKIT_WEB_VIEW(webkit_web_view_new()); gtk_container_add(GTK_CONTAINER(win),GTK_WIDGET(view)); g_signal_connect(view,"load-changed",G_CALLBACK(loaded),NULL); gtk_widget_show_all(win); char *uri=g_filename_to_uri(argv[1],NULL,NULL); webkit_web_view_load_uri(view,uri); g_free(uri); gtk_main(); return 0; }
