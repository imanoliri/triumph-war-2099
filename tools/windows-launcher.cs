using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

namespace TriumphLauncher
{
    internal static class Program
    {
        private const string ResourceName = "TriumphRuntime.zip";
        private static readonly HashSet<string> RootFiles = new HashSet<string>(StringComparer.Ordinal)
        {
            "index.html",
            "style.css",
            "game.js",
            "support.js",
            "music.js",
            "navigation.js"
        };
        private static readonly Regex SrcPattern = new Regex(@"^src/[\w-]+\.js$", RegexOptions.Compiled);
        private static readonly Regex AssetsPattern = new Regex(@"^assets/[\w./-]+\.(png|js|wav|mid)$", RegexOptions.Compiled);

        [STAThread]
        private static int Main(string[] args)
        {
            bool selfCheck = false;
            bool serveOnly = false;
            int port = 0;
            string readyFile = null;

            for (int i = 0; i < args.Length; i++)
            {
                string arg = args[i];
                if (arg == "--self-check")
                {
                    selfCheck = true;
                }
                else if (arg == "--serve-only")
                {
                    serveOnly = true;
                }
                else if (arg == "--port" && i + 1 < args.Length)
                {
                    if (!int.TryParse(args[++i], out port) || port < 0 || port > 65535)
                    {
                        Console.Error.WriteLine("Invalid port number.");
                        return 2;
                    }
                }
                else if (arg == "--ready-file" && i + 1 < args.Length)
                {
                    readyFile = args[++i];
                }
            }

            Dictionary<string, byte[]> files;
            RuntimeStats stats;
            try
            {
                files = LoadEmbeddedRuntime(out stats);
            }
            catch (Exception ex)
            {
                ShowFatal("Failed to load embedded game runtime: " + ex.Message, selfCheck || serveOnly);
                return 1;
            }

            if (selfCheck)
            {
                string summary = string.Format(
                    "self-check ok: files={0} sprites={1} maps={2} customTerrains={3} src={4}",
                    files.Count, stats.SpriteCount, stats.MapCount, stats.CustomTerrainJsCount, stats.SrcJsCount);
                Console.WriteLine(summary);
                Console.Out.Flush();
                if (!string.IsNullOrEmpty(readyFile))
                {
                    File.WriteAllText(readyFile, summary + Environment.NewLine, Encoding.UTF8);
                }
                return 0;
            }

            Mutex instanceMutex = null;
            if (!serveOnly)
            {
                bool createdNew;
                instanceMutex = new Mutex(true, @"Local\TriumphWar2099_DesktopLauncher", out createdNew);
                if (!createdNew)
                {
                    // Allow starting another window safely without stalling forever; still avoid profile race if another instance owns the default profile.
                    instanceMutex.Dispose();
                    instanceMutex = null;
                }
            }

            try
            {
                using (var server = new LoopbackServer(files, port))
                {
                    string url = server.Start();
                    string readyLine = "Triumph executable server: " + url;
                    Console.WriteLine(readyLine);
                    Console.Out.Flush();
                    if (!string.IsNullOrEmpty(readyFile))
                    {
                        string dir = Path.GetDirectoryName(Path.GetFullPath(readyFile));
                        if (!string.IsNullOrEmpty(dir))
                        {
                            Directory.CreateDirectory(dir);
                        }
                        File.WriteAllText(readyFile, url + Environment.NewLine, Encoding.UTF8);
                    }

                    if (serveOnly)
                    {
                        var quit = new ManualResetEvent(false);
                        Console.CancelKeyPress += (sender, e) =>
                        {
                            e.Cancel = true;
                            quit.Set();
                        };
                        quit.WaitOne();
                        return 0;
                    }

                    LaunchDesktopGame(url, instanceMutex == null);
                }
                return 0;
            }
            catch (Exception ex)
            {
                ShowFatal("Failed to start Triumph! War 2099: " + ex.Message, serveOnly);
                return 1;
            }
            finally
            {
                if (instanceMutex != null)
                {
                    try { instanceMutex.ReleaseMutex(); } catch { }
                    instanceMutex.Dispose();
                }
            }
        }

        private struct RuntimeStats
        {
            public int SpriteCount;
            public int MapCount;
            public int CustomTerrainJsCount;
            public int SrcJsCount;
        }

        private static bool IsAllowlistedPath(string name)
        {
            if (string.IsNullOrEmpty(name) || name.Contains("..") || name.Contains("\\"))
            {
                return false;
            }
            return RootFiles.Contains(name) || SrcPattern.IsMatch(name) || AssetsPattern.IsMatch(name);
        }

        private static Dictionary<string, byte[]> LoadEmbeddedRuntime(out RuntimeStats stats)
        {
            stats = new RuntimeStats();
            Stream res = Assembly.GetExecutingAssembly().GetManifestResourceStream(ResourceName);
            if (res == null)
            {
                throw new InvalidOperationException("Missing manifest resource: " + ResourceName);
            }

            var files = new Dictionary<string, byte[]>(StringComparer.Ordinal);
            using (res)
            using (var zip = new ZipArchive(res, ZipArchiveMode.Read))
            {
                foreach (ZipArchiveEntry entry in zip.Entries)
                {
                    if (string.IsNullOrEmpty(entry.Name))
                    {
                        continue;
                    }
                    string key = entry.FullName.Replace('\\', '/').TrimStart('/');
                    if (!IsAllowlistedPath(key))
                    {
                        continue;
                    }
                    using (Stream entryStream = entry.Open())
                    using (var ms = new MemoryStream())
                    {
                        entryStream.CopyTo(ms);
                        files[key] = ms.ToArray();
                    }

                    if (key.StartsWith("assets/images/", StringComparison.Ordinal) && key.EndsWith(".png", StringComparison.Ordinal))
                    {
                        stats.SpriteCount++;
                    }
                    else if (key.StartsWith("assets/maps/", StringComparison.Ordinal) && key.EndsWith(".png", StringComparison.Ordinal))
                    {
                        stats.MapCount++;
                    }
                    else if (key.StartsWith("assets/custom/", StringComparison.Ordinal) && key.EndsWith("/terrain.js", StringComparison.Ordinal))
                    {
                        stats.CustomTerrainJsCount++;
                    }
                    else if (key.StartsWith("src/", StringComparison.Ordinal) && key.EndsWith(".js", StringComparison.Ordinal))
                    {
                        stats.SrcJsCount++;
                    }
                }
            }

            foreach (string required in RootFiles)
            {
                if (!files.ContainsKey(required))
                {
                    throw new InvalidDataException("Missing embedded runtime file: " + required);
                }
            }
            if (stats.SpriteCount != 995)
            {
                throw new InvalidDataException("Expected 995 sprite PNGs, found " + stats.SpriteCount);
            }
            if (stats.MapCount != 9)
            {
                throw new InvalidDataException("Expected 9 map PNGs, found " + stats.MapCount);
            }
            if (stats.CustomTerrainJsCount < 26)
            {
                throw new InvalidDataException("Expected at least 26 custom terrain scripts, found " + stats.CustomTerrainJsCount);
            }
            return files;
        }

        private static string FindChromiumAppHost()
        {
            string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string pf64 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);

            string[] candidates = new[]
            {
                Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf64, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(localApp, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf64, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(localApp, @"Google\Chrome\Application\chrome.exe")
            };

            foreach (string path in candidates)
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path))
                {
                    return path;
                }
            }
            return null;
        }

        private static void LaunchDesktopGame(string url, bool secondaryProfile)
        {
            string browser = FindChromiumAppHost();
            if (browser != null)
            {
                string profileBase = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "TriumphWar2099");
                string profileDir = Path.Combine(
                    profileBase,
                    secondaryProfile ? "Profile_" + Process.GetCurrentProcess().Id : "Profile");
                Directory.CreateDirectory(profileDir);

                var psi = new ProcessStartInfo
                {
                    FileName = browser,
                    Arguments = string.Format(
                        "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size=1280,920 --no-first-run --no-default-browser-check --disable-features=TranslateUI",
                        url,
                        profileDir),
                    UseShellExecute = false
                };

                DateTime launchedAt = DateTime.UtcNow;
                using (Process proc = Process.Start(psi))
                {
                    if (proc != null)
                    {
                        proc.WaitForExit();
                        if ((DateTime.UtcNow - launchedAt).TotalSeconds >= 2.0)
                        {
                            return;
                        }
                    }
                }
            }
            else
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }

            // Fallback window when default browser or existing browser instance hand-off returns early.
            Application.EnableVisualStyles();
            using (var form = new Form())
            {
                form.Text = "Triumph! War 2099";
                form.Width = 420;
                form.Height = 165;
                form.FormBorderStyle = FormBorderStyle.FixedDialog;
                form.MaximizeBox = false;
                form.StartPosition = FormStartPosition.CenterScreen;

                var label = new Label
                {
                    Left = 18,
                    Top = 18,
                    Width = 370,
                    Height = 54,
                    Text = "Triumph! War 2099 is running in your browser at:\n" + url + "\nKeep this window open while playing; close it to stop the server."
                };
                var reopenBtn = new Button
                {
                    Text = "Open Game",
                    Left = 18,
                    Top = 82,
                    Width = 110,
                    Height = 30
                };
                reopenBtn.Click += (s, e) => Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });

                var quitBtn = new Button
                {
                    Text = "Stop Server & Exit",
                    Left = 252,
                    Top = 82,
                    Width = 136,
                    Height = 30
                };
                quitBtn.Click += (s, e) => form.Close();

                form.Controls.Add(label);
                form.Controls.Add(reopenBtn);
                form.Controls.Add(quitBtn);
                Application.Run(form);
            }
        }

        private static void ShowFatal(string message, bool headless)
        {
            Console.Error.WriteLine(message);
            if (!headless)
            {
                MessageBox.Show(message, "Triumph! War 2099", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private sealed class LoopbackServer : IDisposable
        {
            private readonly Dictionary<string, byte[]> _files;
            private readonly TcpListener _listener;
            private volatile bool _running;
            private Thread _acceptThread;

            public LoopbackServer(Dictionary<string, byte[]> files, int port)
            {
                _files = files;
                _listener = new TcpListener(IPAddress.Loopback, port);
            }

            public string Start()
            {
                _listener.Start();
                _running = true;
                int actualPort = ((IPEndPoint)_listener.LocalEndpoint).Port;
                _acceptThread = new Thread(AcceptLoop) { IsBackground = true };
                _acceptThread.Start();
                return "http://127.0.0.1:" + actualPort + "/";
            }

            private void AcceptLoop()
            {
                while (_running)
                {
                    try
                    {
                        TcpClient client = _listener.AcceptTcpClient();
                        ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                    }
                    catch (SocketException)
                    {
                        if (!_running) break;
                    }
                    catch (ObjectDisposedException)
                    {
                        break;
                    }
                }
            }

            private void HandleClient(TcpClient client)
            {
                using (client)
                {
                    client.ReceiveTimeout = 5000;
                    client.SendTimeout = 10000;
                    try
                    {
                        NetworkStream stream = client.GetStream();
                        string requestLine = ReadRequestLine(stream);
                        if (string.IsNullOrEmpty(requestLine))
                        {
                            WriteError(stream, 400, "Bad Request");
                            return;
                        }

                        string[] parts = requestLine.Split(' ');
                        if (parts.Length < 2)
                        {
                            WriteError(stream, 400, "Bad Request");
                            return;
                        }

                        string method = parts[0].ToUpperInvariant();
                        if (method != "GET" && method != "HEAD")
                        {
                            WriteError(stream, 405, "Method Not Allowed");
                            return;
                        }

                        string rawTarget = parts[1];
                        int qIdx = rawTarget.IndexOf('?');
                        if (qIdx >= 0) rawTarget = rawTarget.Substring(0, qIdx);
                        int hIdx = rawTarget.IndexOf('#');
                        if (hIdx >= 0) rawTarget = rawTarget.Substring(0, hIdx);

                        string decoded;
                        try
                        {
                            decoded = Uri.UnescapeDataString(rawTarget);
                        }
                        catch
                        {
                            WriteError(stream, 400, "Bad Request");
                            return;
                        }

                        string name = decoded.TrimStart('/');
                        if (string.IsNullOrEmpty(name)) name = "index.html";

                        byte[] payload;
                        if (!IsAllowlistedPath(name) || !_files.TryGetValue(name, out payload))
                        {
                            WriteError(stream, 404, "Not Found");
                            return;
                        }

                        string contentType = GetContentType(name);
                        string headers = string.Format(
                            "HTTP/1.1 200 OK\r\nContent-Type: {0}\r\nContent-Length: {1}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n",
                            contentType,
                            payload.Length);
                        byte[] headerBytes = Encoding.ASCII.GetBytes(headers);
                        stream.Write(headerBytes, 0, headerBytes.Length);
                        if (method == "GET")
                        {
                            stream.Write(payload, 0, payload.Length);
                        }
                        stream.Flush();
                    }
                    catch
                    {
                        // Ignore aborted client sockets during browser page transitions.
                    }
                }
            }

            private static string ReadRequestLine(NetworkStream stream)
            {
                var buffer = new byte[8192];
                int total = 0;
                while (total < buffer.Length)
                {
                    int read = stream.Read(buffer, total, buffer.Length - total);
                    if (read <= 0) break;
                    total += read;
                    string current = Encoding.ASCII.GetString(buffer, 0, total);
                    int lineEnd = current.IndexOf("\r\n", StringComparison.Ordinal);
                    if (lineEnd >= 0)
                    {
                        return current.Substring(0, lineEnd);
                    }
                }
                return null;
            }

            private static void WriteError(NetworkStream stream, int code, string reason)
            {
                string resp = string.Format(
                    "HTTP/1.1 {0} {1}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
                    code,
                    reason);
                byte[] bytes = Encoding.ASCII.GetBytes(resp);
                stream.Write(bytes, 0, bytes.Length);
                stream.Flush();
            }

            private static string GetContentType(string name)
            {
                string ext = Path.GetExtension(name).ToLowerInvariant();
                if (ext == ".html") return "text/html; charset=utf-8";
                if (ext == ".css") return "text/css";
                if (ext == ".js") return "text/javascript";
                if (ext == ".png") return "image/png";
                if (ext == ".wav") return "audio/wav";
                if (ext == ".mid") return "audio/midi";
                return "application/octet-stream";
            }

            public void Dispose()
            {
                _running = false;
                try { _listener.Stop(); } catch { }
            }
        }
    }
}
