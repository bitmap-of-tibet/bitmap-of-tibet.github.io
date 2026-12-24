#!/usr/bin/env python3
import functools
import http.server
import os
import shutil
import socket
import subprocess
import threading
import time
import webbrowser

APP_DIR = os.path.dirname(os.path.abspath(__file__))

def find_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]

def start_server(port):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=APP_DIR)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd

def open_window(url):
    chromium_bins = [
        "google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
        "/snap/bin/chromium", "/snap/bin/brave", "brave-browser", "microsoft-edge",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ]
    for b in chromium_bins:
        exe = b if os.path.exists(b) else shutil.which(b)
        if exe:
            subprocess.Popen([exe, f"--app={url}", "--window-size=920,1120"])
            return

    firefox_bins = ["firefox", "/snap/bin/firefox", "/Applications/Firefox.app/Contents/MacOS/firefox"]
    for f in firefox_bins:
        exe = f if os.path.exists(f) else shutil.which(f)
        if exe:
            subprocess.Popen([exe, "--new-window", url])
            return

    webbrowser.open(url)

if __name__ == "__main__":
    port = find_free_port()
    httpd = start_server(port)
    url = f"http://127.0.0.1:{port}/index.html"
    print(f"Bitmap of Tibet HUD running at {url}")
    print("Leave this window open while viewing (press Ctrl+C to stop).")
    time.sleep(0.4)
    open_window(url)
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down Bitmap of Tibet HUD...")
    finally:
        httpd.shutdown()
