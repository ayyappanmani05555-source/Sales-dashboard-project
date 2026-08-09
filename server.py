import http.server
import socketserver
import os
import json
import sys
import urllib.parse
import pandas as pd
import numpy as np

# Set standard output encoding to UTF-8 for Windows console compatibility
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class DashboardHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Enable CORS and caching headers for high performance
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200, "ok")
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/analyze':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                df = pd.DataFrame(data)
                
                # Perform Pandas Statistical Calculations
                numeric_df = df.select_dtypes(include=[np.number])
                
                summary = {
                    "total_records": len(df),
                    "total_columns": len(df.columns),
                    "column_names": list(df.columns),
                    "numeric_columns": list(numeric_df.columns),
                    "stats": numeric_df.describe().to_dict() if not numeric_df.empty else {}
                }

                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(summary).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
        else:
            self.send_error(404, "Endpoint not found")

print("==================================================")
print("DataPulse AI Analytics Dashboard Server Started")
print(f"Website URL: http://localhost:{PORT}")
print("==================================================")

handler = DashboardHTTPRequestHandler
with socketserver.TCPServer(("", PORT), handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer shutting down gracefully.")
        httpd.server_close()

