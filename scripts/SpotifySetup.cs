using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Spotify Desktop Setup")]
[assembly: AssemblyProduct("Spotify Desktop")]
[assembly: AssemblyVersion("2.2.0.0")]

namespace SpotifySetup {
    internal class SetupForm : Form {
        private TextBox pathBox;
        private Button browseBtn;
        private CheckBox desktopChk;
        private CheckBox startMenuChk;
        private CheckBox launchChk;
        private Button installBtn;
        private Button cancelBtn;
        private ProgressBar progBar;
        private Label statusLbl;

        public SetupForm() {
            Text = "Spotify Desktop Setup";
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(540, 380);
            BackColor = Color.FromArgb(20, 21, 26);
            ForeColor = Color.White;
            Font = new Font("Segoe UI", 9.5f);

            var title = new Label {
                Text = "Install Spotify Desktop",
                Font = new Font("Segoe UI Semibold", 17f),
                ForeColor = Color.White,
                Location = new Point(26, 22),
                AutoSize = true
            };
            var sub = new Label {
                Text = "Tidewater UI Desktop Client with Ad-Block, Synced Lyrics & Equalizer",
                ForeColor = Color.FromArgb(165, 168, 180),
                Location = new Point(28, 56),
                AutoSize = true
            };

            var pathLbl = new Label {
                Text = "Install folder (choose any custom path):",
                ForeColor = Color.FromArgb(215, 218, 226),
                Location = new Point(28, 98),
                AutoSize = true
            };
            string defaultDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Programs",
                "Spotify"
            );
            pathBox = new TextBox {
                Text = defaultDir,
                Location = new Point(28, 122),
                Size = new Size(388, 28),
                BackColor = Color.FromArgb(32, 34, 42),
                ForeColor = Color.White,
                BorderStyle = BorderStyle.FixedSingle
            };
            browseBtn = new Button {
                Text = "Browse...",
                Location = new Point(424, 121),
                Size = new Size(88, 27),
                BackColor = Color.FromArgb(46, 48, 58),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat
            };
            browseBtn.FlatAppearance.BorderColor = Color.FromArgb(74, 76, 88);
            browseBtn.Click += (s, e) => {
                using (var fbd = new FolderBrowserDialog()) {
                    fbd.Description = "Select folder where Spotify (spotify.exe) should be installed";
                    fbd.SelectedPath = Directory.Exists(pathBox.Text) ? pathBox.Text : defaultDir;
                    if (fbd.ShowDialog(this) == DialogResult.OK && !string.IsNullOrWhiteSpace(fbd.SelectedPath)) {
                        string picked = fbd.SelectedPath.TrimEnd('\\');
                        if (!picked.EndsWith("\\Spotify", StringComparison.OrdinalIgnoreCase)) {
                            picked = Path.Combine(picked, "Spotify");
                        }
                        pathBox.Text = picked;
                    }
                }
            };

            desktopChk = new CheckBox {
                Text = "Create Desktop shortcut",
                Checked = true,
                Location = new Point(28, 168),
                AutoSize = true,
                ForeColor = Color.FromArgb(228, 230, 236)
            };
            startMenuChk = new CheckBox {
                Text = "Add to Start Menu",
                Checked = true,
                Location = new Point(28, 196),
                AutoSize = true,
                ForeColor = Color.FromArgb(228, 230, 236)
            };
            launchChk = new CheckBox {
                Text = "Launch spotify.exe after installation",
                Checked = true,
                Location = new Point(28, 224),
                AutoSize = true,
                ForeColor = Color.FromArgb(228, 230, 236)
            };

            progBar = new ProgressBar {
                Location = new Point(28, 266),
                Size = new Size(484, 14),
                Style = ProgressBarStyle.Continuous,
                Maximum = 100,
                Value = 0
            };
            statusLbl = new Label {
                Text = "Ready to install Spotify Desktop to your selected location.",
                ForeColor = Color.FromArgb(158, 162, 175),
                Location = new Point(28, 288),
                Size = new Size(484, 22)
            };

            installBtn = new Button {
                Text = "Install",
                Location = new Point(316, 326),
                Size = new Size(96, 34),
                BackColor = Color.FromArgb(30, 215, 96),
                ForeColor = Color.FromArgb(12, 14, 16),
                Font = new Font("Segoe UI Semibold", 9.5f),
                FlatStyle = FlatStyle.Flat
            };
            installBtn.FlatAppearance.BorderSize = 0;
            installBtn.Click += OnInstallClick;

            cancelBtn = new Button {
                Text = "Cancel",
                Location = new Point(422, 326),
                Size = new Size(90, 34),
                BackColor = Color.FromArgb(44, 46, 56),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat
            };
            cancelBtn.FlatAppearance.BorderColor = Color.FromArgb(74, 76, 88);
            cancelBtn.Click += (s, e) => Close();

            Controls.AddRange(new Control[] {
                title, sub, pathLbl, pathBox, browseBtn,
                desktopChk, startMenuChk, launchChk,
                progBar, statusLbl, installBtn, cancelBtn
            });
        }

        private static void CreateShortcut(string lnkPath, string targetExe, string workDir) {
            Type t = Type.GetTypeFromProgID("WScript.Shell");
            if (t == null) return;
            object shell = Activator.CreateInstance(t);
            try {
                object sc = t.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { lnkPath });
                Type sct = sc.GetType();
                sct.InvokeMember("TargetPath", BindingFlags.SetProperty, null, sc, new object[] { targetExe });
                sct.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, sc, new object[] { workDir });
                sct.InvokeMember("Description", BindingFlags.SetProperty, null, sc, new object[] { "Spotify Desktop" });
                sct.InvokeMember("IconLocation", BindingFlags.SetProperty, null, sc, new object[] { targetExe + ",0" });
                sct.InvokeMember("Save", BindingFlags.InvokeMethod, null, sc, null);
            } finally {
                Marshal.ReleaseComObject(shell);
            }
        }

        private void OnInstallClick(object sender, EventArgs e) {
            string destDir = (pathBox.Text ?? "").Trim();
            if (string.IsNullOrWhiteSpace(destDir)) {
                MessageBox.Show(this, "Please select a valid installation folder.", "Invalid Path", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            installBtn.Enabled = false;
            browseBtn.Enabled = false;
            pathBox.Enabled = false;

            try {
                statusLbl.Text = "Closing running Spotify instances...";
                progBar.Value = 10;
                Application.DoEvents();
                foreach (Process p in Process.GetProcessesByName("spotify")) {
                    try {
                        p.Kill();
                        p.WaitForExit(3000);
                    } catch { }
                }

                statusLbl.Text = "Creating installation folder...";
                progBar.Value = 20;
                Application.DoEvents();
                Directory.CreateDirectory(destDir);

                string exePath = Path.Combine(destDir, "spotify.exe");
                string dllPath = Path.Combine(destDir, "WebView2Loader.dll");
                if (File.Exists(exePath)) File.Delete(exePath);
                if (File.Exists(dllPath)) File.Delete(dllPath);

                statusLbl.Text = "Extracting spotify.exe...";
                progBar.Value = 45;
                Application.DoEvents();

                Assembly asm = Assembly.GetExecutingAssembly();
                using (Stream resStream = asm.GetManifestResourceStream("spotify.zip")) {
                    if (resStream == null) throw new Exception("Embedded payload spotify.zip missing.");
                    string tmpZip = Path.Combine(Path.GetTempPath(), "spotify_setup_" + Guid.NewGuid().ToString("N") + ".zip");
                    try {
                        using (FileStream fs = File.Create(tmpZip)) resStream.CopyTo(fs);
                        using (ZipArchive archive = ZipFile.OpenRead(tmpZip)) {
                            foreach (ZipArchiveEntry entry in archive.Entries) {
                                if (string.IsNullOrEmpty(entry.Name)) continue;
                                string outFile = Path.Combine(destDir, entry.FullName);
                                string parent = Path.GetDirectoryName(outFile);
                                if (!string.IsNullOrEmpty(parent)) Directory.CreateDirectory(parent);
                                entry.ExtractToFile(outFile, true);
                            }
                        }
                    } finally {
                        if (File.Exists(tmpZip)) File.Delete(tmpZip);
                    }
                }

                progBar.Value = 75;
                statusLbl.Text = "Creating shortcuts...";
                Application.DoEvents();

                if (desktopChk.Checked) {
                    string dLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Spotify.lnk");
                    CreateShortcut(dLnk, exePath, destDir);
                }
                if (startMenuChk.Checked) {
                    string smDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Spotify");
                    Directory.CreateDirectory(smDir);
                    CreateShortcut(Path.Combine(smDir, "Spotify.lnk"), exePath, destDir);
                }

                // Write uninstaller script & HKCU Add/Remove Programs registration
                string uninstBat = Path.Combine(destDir, "Uninstall.bat");
                File.WriteAllText(uninstBat,
                    "@echo off\r\ntaskkill /IM spotify.exe /F >nul 2>&1\r\n" +
                    "del /Q \"" + Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Spotify.lnk") + "\" >nul 2>&1\r\n" +
                    "rmdir /S /Q \"" + Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Spotify") + "\" >nul 2>&1\r\n" +
                    "reg delete \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\SpotifyLucent\" /f >nul 2>&1\r\n" +
                    "echo Uninstalled Spotify Desktop. You may close this window.\r\n" +
                    "start /b \"\" cmd /c \"timeout /t 2 >nul & rmdir /S /Q \"\"" + destDir + "\"\"\"\r\n"
                );
                using (RegistryKey key = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\SpotifyLucent")) {
                    if (key != null) {
                        key.SetValue("DisplayName", "Spotify Desktop");
                        key.SetValue("InstallLocation", destDir);
                        key.SetValue("DisplayIcon", exePath);
                        key.SetValue("UninstallString", "\"" + uninstBat + "\"");
                        key.SetValue("DisplayVersion", "2.2.0");
                        key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                    }
                }

                progBar.Value = 100;
                statusLbl.Text = "Installed successfully to " + destDir;
                Application.DoEvents();

                if (launchChk.Checked && File.Exists(exePath)) {
                    Process.Start(new ProcessStartInfo(exePath) { WorkingDirectory = destDir });
                } else {
                    MessageBox.Show(this, "Spotify Desktop has been installed to:\n" + destDir, "Setup Complete", MessageBoxButtons.OK, MessageBoxIcon.Information);
                }
                Close();
            } catch (Exception ex) {
                installBtn.Enabled = true;
                browseBtn.Enabled = true;
                pathBox.Enabled = true;
                statusLbl.Text = "Install failed: " + ex.Message;
                MessageBox.Show(this, "Installation error:\n" + ex.Message, "Setup Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }

    internal static class Program {
        [STAThread]
        private static void Main() {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new SetupForm());
        }
    }
}
