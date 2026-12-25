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

                        byte[] payload = null;
                        if (string.Equals(name, "assets/audio/gm-bank.js", StringComparison.Ordinal))
                        {
                            if (!_files.TryGetValue(name, out payload))
                            {
                                payload = DlsBankBuilder.GetOrBuildGmBank();
                            }
                            if (payload == null)
                            {
                                WriteError(stream, 404, "Not Found");
                                return;
                            }
                        }
                        else if (!IsAllowlistedPath(name) || !_files.TryGetValue(name, out payload))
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

        // In-memory RIFF/DLS reader for the host PC's installed Windows gm.dls (never bundled or redistributed).
        private static class DlsBankBuilder
        {
            private static readonly object Sync = new object();
            private static bool _attempted;
            private static byte[] _cached;

            public static byte[] GetOrBuildGmBank()
            {
                lock (Sync)
                {
                    if (_attempted) return _cached;
                    _attempted = true;
                    try
                    {
                        string windir = Environment.GetEnvironmentVariable("WINDIR");
                        if (string.IsNullOrEmpty(windir)) windir = @"C:\Windows";
                        string dlsPath = Path.Combine(windir, @"System32\drivers\gm.dls");
                        if (!File.Exists(dlsPath)) return null;
                        byte[] buf = File.ReadAllBytes(dlsPath);
                        string json = BuildJson(buf);
                        _cached = Encoding.UTF8.GetBytes("window.WINDOWS_MIDI_BANK=" + json + ";\n");
                    }
                    catch
                    {
                        _cached = null;
                    }
                    return _cached;
                }
            }

            private static string Ascii(byte[] b, int off, int len)
            {
                return Encoding.ASCII.GetString(b, off, len);
            }

            private static ushort U16(byte[] b, int o) { return BitConverter.ToUInt16(b, o); }
            private static short I16(byte[] b, int o) { return BitConverter.ToInt16(b, o); }
            private static uint U32(byte[] b, int o) { return BitConverter.ToUInt32(b, o); }
            private static int I32(byte[] b, int o) { return BitConverter.ToInt32(b, o); }

            private static double TcToSeconds(int scale)
            {
                if (scale <= -2147483640) return 0;
                double v = Math.Pow(2.0, scale / 65536.0 / 1200.0);
                if (v < 0) return 0;
                if (v > 60) return 60;
                return v;
            }

            private static string Inv(double v)
            {
                return v.ToString("0.####", System.Globalization.CultureInfo.InvariantCulture);
            }

            private static string ParseSampleJson(byte[] b, int p)
            {
                uint size = U32(b, p);
                int root = U16(b, p + 4);
                int fine = I16(b, p + 6);
                int atten = I32(b, p + 8);
                uint count = U32(b, p + 16);
                double gain = Math.Pow(10.0, atten / 65536.0 / 200.0);
                var sb = new StringBuilder();
                sb.Append("{\"root\":").Append(root)
                  .Append(",\"fine\":").Append(fine)
                  .Append(",\"gain\":").Append(Inv(gain))
                  .Append(",\"loops\":[");
                for (uint i = 0; i < count; i++)
                {
                    if (i > 0) sb.Append(',');
                    int lo = p + (int)size + (int)i * 16;
                    sb.Append('[').Append(U32(b, lo + 8)).Append(',').Append(U32(b, lo + 12)).Append(']');
                }
                sb.Append("]}");
                return sb.ToString();
            }

            private static Dictionary<string, int> ReadArtMap(byte[] b, int start, int end)
            {
                var map = new Dictionary<string, int>(StringComparer.Ordinal);
                int pos = start;
                while (pos + 8 <= end)
                {
                    string id = Ascii(b, pos, 4);
                    int len = (int)U32(b, pos + 4);
                    int dataPos = pos + 8;
                    if (id == "LIST" && len >= 4 && Ascii(b, dataPos, 4) == "lart")
                    {
                        int lp = dataPos + 4;
                        int lend = dataPos + len;
                        while (lp + 8 <= lend)
                        {
                            string cid = Ascii(b, lp, 4);
                            int clen = (int)U32(b, lp + 4);
                            int cp = lp + 8;
                            if (cid == "art1" && cp + 8 <= lend)
                            {
                                int sz = (int)U32(b, cp);
                                int cnt = (int)U32(b, cp + 4);
                                for (int i = 0; i < cnt; i++)
                                {
                                    int ao = cp + sz + i * 12;
                                    if (ao + 12 > cp + clen) break;
                                    string k = U16(b, ao) + ":" + U16(b, ao + 2) + ":" + U16(b, ao + 4);
                                    map[k] = I32(b, ao + 8);
                                }
                            }
                            lp += 8 + clen + (clen & 1);
                        }
                    }
                    pos += 8 + len + (len & 1);
                }
                return map;
            }

            private static string ArtMapToJson(Dictionary<string, int> arts)
            {
                if (arts == null || arts.Count == 0) return null;
                var parts = new List<string>();
                int val;
                if (arts.TryGetValue("0:0:518", out val)) parts.Add("\"atk\":" + Inv(Math.Round(TcToSeconds(val) * 10000.0) / 10000.0));
                if (arts.TryGetValue("0:0:519", out val)) parts.Add("\"dec\":" + Inv(Math.Round(TcToSeconds(val) * 10000.0) / 10000.0));
                if (arts.TryGetValue("0:0:520", out val))
                {
                    double sus = Math.Max(0.0, Math.Min(1.0, Math.Round((double)val) / 1000.0));
                    parts.Add("\"sus\":" + Inv(sus));
                }
                if (arts.TryGetValue("0:0:521", out val)) parts.Add("\"rel\":" + Inv(Math.Round(TcToSeconds(val) * 10000.0) / 10000.0));
                if (arts.TryGetValue("3:0:519", out val)) parts.Add("\"keyDec\":" + Inv(Math.Round((val / 65536.0 / 1200.0) * 1000.0) / 1000.0));
                if (arts.TryGetValue("5:0:3", out val)) parts.Add("\"eg2Pitch\":" + Inv(Math.Round((val / 65536.0 / 100.0) * 1000.0) / 1000.0));
                if (arts.TryGetValue("0:0:779", out val)) parts.Add("\"eg2Dec\":" + Inv(Math.Round(TcToSeconds(val) * 10000.0) / 10000.0));
                if (arts.TryGetValue("0:0:4", out val))
                {
                    double pan = Math.Max(-1.0, Math.Min(1.0, Math.Round((val / 65536.0 / 500.0) * 1000.0) / 1000.0));
                    parts.Add("\"pan\":" + Inv(pan));
                }
                return parts.Count > 0 ? "{" + string.Join(",", parts.ToArray()) + "}" : null;
            }

            private static string BuildJson(byte[] b)
            {
                if (b.Length < 12 || Ascii(b, 0, 4) != "RIFF" || Ascii(b, 8, 12 - 8) != "DLS ")
                    throw new InvalidDataException("Invalid RIFF/DLS");

                int wp = -1, wn = -1, pp = -1, ip = -1, il = -1;
                int pos = 12;
                while (pos + 8 <= b.Length)
                {
                    string id = Ascii(b, pos, 4);
                    int len = (int)U32(b, pos + 4);
                    int q = pos + 8;
                    if (id == "LIST" && len >= 4)
                    {
                        string kind = Ascii(b, q, 4);
                        if (kind == "wvpl") { wp = q; wn = len; }
                        else if (kind == "lins") { ip = q; il = len; }
                    }
                    else if (id == "ptbl") { pp = q; }
                    pos += 8 + len + (len & 1);
                }
                if (wp < 0 || pp < 0 || ip < 0) throw new InvalidDataException("Missing DLS chunks");

                var offsets = new Dictionary<uint, int>();
                var waveSamples = new List<string>();
                var wavesSb = new StringBuilder();
                wavesSb.Append('[');
                int wpos = wp + 4, wend = wp + wn;
                while (wpos + 8 <= wend)
                {
                    string id = Ascii(b, wpos, 4);
                    int len = (int)U32(b, wpos + 4);
                    int q = wpos + 8;
                    if (id == "LIST" && len >= 4 && Ascii(b, q, 4) == "wave")
                    {
                        int fq = -1, dq = -1, dl = -1, sq = -1;
                        int cp = q + 4, cend = q + len;
                        while (cp + 8 <= cend)
                        {
                            string cid = Ascii(b, cp, 4);
                            int clen = (int)U32(b, cp + 4);
                            int cq = cp + 8;
                            if (cid == "fmt ") fq = cq;
                            else if (cid == "data") { dq = cq; dl = clen; }
                            else if (cid == "wsmp") sq = cq;
                            cp += 8 + clen + (clen & 1);
                        }
                        if (fq >= 0 && dq >= 0)
                        {
                            uint rate = U32(b, fq + 4);
                            int frames = dl / 2;
                            string pcm = Convert.ToBase64String(b, dq, dl);
                            string sampleJson = sq >= 0 ? ParseSampleJson(b, sq) : "null";
                            offsets[(uint)(wpos - (wp + 4))] = waveSamples.Count;
                            if (waveSamples.Count > 0) wavesSb.Append(',');
                            wavesSb.Append("{\"rate\":").Append(rate)
                                   .Append(",\"frames\":").Append(frames)
                                   .Append(",\"pcm\":\"").Append(pcm)
                                   .Append("\",\"sample\":").Append(sampleJson).Append('}');
                            waveSamples.Add(sampleJson);
                        }
                    }
                    wpos += 8 + len + (len & 1);
                }
                wavesSb.Append(']');

                int ptblSize = (int)U32(b, pp);
                int ptblCount = (int)U32(b, pp + 4);
                var cues = new int[ptblCount];
                for (int i = 0; i < ptblCount; i++)
                {
                    uint off = U32(b, pp + ptblSize + i * 4);
                    cues[i] = offsets[off];
                }

                string shaHex;
                using (var sha = System.Security.Cryptography.SHA256.Create())
                {
                    byte[] h = sha.ComputeHash(b);
                    var hsb = new StringBuilder(64);
                    for (int i = 0; i < h.Length; i++) hsb.Append(h[i].ToString("x2"));
                    shaHex = hsb.ToString();
                }

                var instSb = new StringBuilder();
                var artSb = new StringBuilder();
                instSb.Append('{');
                artSb.Append('{');
                bool firstInst = true, firstArt = true;
                int ipos = ip + 4, iend = ip + il;
                while (ipos + 8 <= iend)
                {
                    string id = Ascii(b, ipos, 4);
                    int len = (int)U32(b, ipos + 4);
                    int q = ipos + 8;
                    if (id == "LIST" && len >= 4 && Ascii(b, q, 4) == "ins ")
                    {
                        int inshQ = -1;
                        int cp = q + 4, cend = q + len;
                        var lrgnRanges = new List<int[]>();
                        while (cp + 8 <= cend)
                        {
                            string cid = Ascii(b, cp, 4);
                            int clen = (int)U32(b, cp + 4);
                            int cq = cp + 8;
                            if (cid == "insh") inshQ = cq;
                            else if (cid == "LIST" && clen >= 4 && Ascii(b, cq, 4) == "lrgn") lrgnRanges.Add(new int[] { cq + 4, cq + clen });
                            cp += 8 + clen + (clen & 1);
                        }
                        if (inshQ >= 0)
                        {
                            uint bank = U32(b, inshQ + 4);
                            uint prog = U32(b, inshQ + 8);
                            if ((bank & 0x7fffffffU) == 0)
                            {
                                string key = ((bank & 0x80000000U) != 0 ? "drum:" : "melodic:") + prog;
                                var insArts = ReadArtMap(b, q + 4, cend);
                                string insArtJson = ArtMapToJson(insArts);
                                if (insArtJson != null)
                                {
                                    if (!firstArt) artSb.Append(',');
                                    firstArt = false;
                                    artSb.Append('"').Append(key).Append("\":").Append(insArtJson);
                                }
                                if (!firstInst) instSb.Append(',');
                                firstInst = false;
                                instSb.Append('"').Append(key).Append("\":[");
                                bool firstRgn = true;
                                foreach (var lr in lrgnRanges)
                                {
                                    int rp = lr[0], rend = lr[1];
                                    while (rp + 8 <= rend)
                                    {
                                        string rid = Ascii(b, rp, 4);
                                        int rlen = (int)U32(b, rp + 4);
                                        int rq = rp + 8;
                                        if (rid == "LIST" && rlen >= 4 && Ascii(b, rq, 4) == "rgn ")
                                        {
                                            int rgnhQ = -1, wlnkQ = -1, rsq = -1;
                                            int rcp = rq + 4, rcend = rq + rlen;
                                            while (rcp + 8 <= rcend)
                                            {
                                                string rcid = Ascii(b, rcp, 4);
                                                int rclen = (int)U32(b, rcp + 4);
                                                int rcq = rcp + 8;
                                                if (rcid == "rgnh") rgnhQ = rcq;
                                                else if (rcid == "wlnk") wlnkQ = rcq;
                                                else if (rcid == "wsmp") rsq = rcq;
                                                rcp += 8 + rclen + (rclen & 1);
                                            }
                                            if (rgnhQ >= 0 && wlnkQ >= 0)
                                            {
                                                int low = U16(b, rgnhQ);
                                                int high = U16(b, rgnhQ + 2);
                                                int vlow = U16(b, rgnhQ + 4);
                                                int vhigh = U16(b, rgnhQ + 6);
                                                int keyGroup = U16(b, rgnhQ + 10);
                                                int wIdx = cues[U32(b, wlnkQ + 8)];
                                                var merged = new Dictionary<string, int>(insArts, StringComparer.Ordinal);
                                                foreach (var kv in ReadArtMap(b, rq + 4, rcend)) merged[kv.Key] = kv.Value;
                                                string mArtJson = ArtMapToJson(merged);
                                                string sJson = rsq >= 0 ? ParseSampleJson(b, rsq) : waveSamples[wIdx];
                                                if (!firstRgn) instSb.Append(',');
                                                firstRgn = false;
                                                instSb.Append("{\"low\":").Append(low)
                                                      .Append(",\"high\":").Append(high)
                                                      .Append(",\"vlow\":").Append(vlow)
                                                      .Append(",\"vhigh\":").Append(vhigh)
                                                      .Append(",\"wave\":").Append(wIdx);
                                                if (keyGroup != 0) instSb.Append(",\"keyGroup\":").Append(keyGroup);
                                                if (mArtJson != null) instSb.Append(",\"art\":").Append(mArtJson);
                                                instSb.Append(",\"sample\":").Append(sJson).Append('}');
                                            }
                                        }
                                        rp += 8 + rlen + (rlen & 1);
                                    }
                                }
                                instSb.Append(']');
                            }
                        }
                    }
                    ipos += 8 + len + (len & 1);
                }
                instSb.Append('}');
                artSb.Append('}');

                return "{\"source\":\"Installed Windows gm.dls (Microsoft/Roland)\",\"sha256\":\"" + shaHex
                    + "\",\"waves\":" + wavesSb.ToString()
                    + ",\"instruments\":" + instSb.ToString()
                    + ",\"instrumentArt\":" + artSb.ToString() + "}";
            }
        }
    }
}
