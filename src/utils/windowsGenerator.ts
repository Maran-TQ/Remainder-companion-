import { COMPANION_PROFILES, getCompanionDisplayName } from '../data/defaults';
import { DesktopSettings, ReminderItem } from '../types/companion';

function escapePsSingleQuoted(value: string): string {
  return value.replace(/'/g, "''");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripDataUrlPrefix(dataUrl: string): string {
  return dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
}

export function triggerFileDownload(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function generateWindowsPowerShellApp(
  reminders: ReminderItem[],
  settings: DesktopSettings,
  companionSprites?: Record<string, string> | null
): string {
  const activeReminders = reminders.filter((r) => r.enabled);
  const effectiveReminders = activeReminders.length > 0 ? activeReminders : reminders.slice(0, 1);
  const profile = COMPANION_PROFILES.find((p) => p.id === settings.companionId) ?? COMPANION_PROFILES[0];
  const companionName = getCompanionDisplayName(settings.companionId, settings.customNames);

  const psReminderLines = effectiveReminders
    .map(
      (r) =>
        `  @{ Title = '${escapePsSingleQuoted(r.title)}'; Message = '${escapePsSingleQuoted(r.message)}'; Category = '${escapePsSingleQuoted(r.category)}'; Minutes = ${Math.max(1, Math.round(r.intervalMinutes))} }`
    )
    .join(',\r\n');

  const scaleFactor = settings.scale === 'compact' ? 0.88 : settings.scale === 'large' ? 1.12 : 1.0;

  const spriteEntries = companionSprites
    ? Object.entries(companionSprites).filter(([, val]) => Boolean(val))
    : [];
  const hasSprites = spriteEntries.length > 0;

  const psSpriteMapLines = spriteEntries
    .map(([key, dataUrl]) => `  '${escapePsSingleQuoted(key)}' = '${stripDataUrlPrefix(dataUrl)}'`)
    .join('\r\n');

  const characterImageXaml = hasSprites
    ? `      <!-- Frameless Transparent Cutout Character -->
      <Image x:Name="CharacterSprite"
             Height="230"
             Stretch="Uniform"
             HorizontalAlignment="Center"
             RenderTransformOrigin="0.5,0.5"
             Margin="0,2,0,6">
        <Image.RenderTransform>
          <TransformGroup>
            <ScaleTransform x:Name="SpriteFlip" ScaleX="1" ScaleY="1" />
            <TranslateTransform x:Name="SpriteHop" X="0" Y="0" />
          </TransformGroup>
        </Image.RenderTransform>
        <Image.Effect>
          <DropShadowEffect BlurRadius="16" ShadowDepth="4" Opacity="0.55" Color="#04050B" />
        </Image.Effect>
      </Image>`
    : '';

  const characterImageLoader = hasSprites
    ? `$SpriteBase64Map = @{
${psSpriteMapLines}
}
$SpriteBitmapCache = @{}
foreach ($k in $SpriteBase64Map.Keys) {
  $b64 = $SpriteBase64Map[$k]
  if ($b64 -and $b64.Length -gt 0) {
    $imgBytes = [Convert]::FromBase64String($b64)
    $ms = New-Object System.IO.MemoryStream(,$imgBytes)
    $bmp = New-Object System.Windows.Media.Imaging.BitmapImage
    $bmp.BeginInit()
    $bmp.StreamSource = $ms
    $bmp.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
    $bmp.EndInit()
    $bmp.Freeze()
    $SpriteBitmapCache[$k] = $bmp
  }
}
$spriteControl = $window.FindName('CharacterSprite')
function Set-SpriteForBreak([string]$category, [bool]$isWalking) {
  if (-not $spriteControl) { return }
  $key = if ($isWalking) {
    if ($category -eq 'water' -and $SpriteBitmapCache.ContainsKey('waterWalk')) { 'waterWalk' }
    elseif ($SpriteBitmapCache.ContainsKey('walk')) { 'walk' }
    else { 'waterWalk' }
  } else {
    if ($SpriteBitmapCache.ContainsKey($category)) { $category }
    elseif ($category -ne 'water' -and $SpriteBitmapCache.ContainsKey('walk')) { 'walk' }
    elseif ($SpriteBitmapCache.ContainsKey('custom')) { 'custom' }
    else { 'water' }
  }
  if ($SpriteBitmapCache.ContainsKey($key)) {
    $spriteControl.Source = $SpriteBitmapCache[$key]
  }
}`
    : `function Set-SpriteForBreak([string]$category, [bool]$isWalking) { }`;

  return `# Reminder Companion for Windows 10/11 (v0.1.0)
# Companion: ${companionName} (${profile.role})
# Dock: ${settings.dockCorner} | Sound: ${settings.soundEnabled ? 'On' : 'Off'}
# Usage: Double-click Launch-ReminderCompanion.bat or run:
#   powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File .\\ReminderCompanion-Windows.ps1

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$CompanionName = '${escapePsSingleQuoted(companionName)}'
$DockCorner = '${settings.dockCorner}'
$SoundEnabled = $${settings.soundEnabled ? 'true' : 'false'}
$ScaleFactor = ${scaleFactor}

$Reminders = @(
${psReminderLines}
)

$xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Reminder Companion"
        WindowStyle="None"
        AllowsTransparency="True"
        Background="Transparent"
        Topmost="True"
        ShowInTaskbar="False"
        ShowActivated="False"
        SizeToContent="WidthAndHeight"
        ResizeMode="NoResize">
  <Grid Margin="14">
    <Grid.LayoutTransform>
      <ScaleTransform ScaleX="$ScaleFactor" ScaleY="$ScaleFactor" />
    </Grid.LayoutTransform>
    <StackPanel Width="296">
      <!-- iOS Frosted Speech Bubble (shown once 3 walk steps finish) -->
      <StackPanel x:Name="BubbleGroup" Visibility="Hidden">
        <Border x:Name="BubbleCard"
                Background="#EBF6FBFF"
                CornerRadius="18"
                Padding="16,13"
                BorderBrush="#FFFFFF"
                BorderThickness="1">
          <Border.Effect>
            <DropShadowEffect BlurRadius="22" ShadowDepth="6" Opacity="0.18" Color="#0F2342" />
          </Border.Effect>
          <StackPanel>
            <TextBlock x:Name="ReminderTitle"
                       Text="Water break"
                       Foreground="#0066E6"
                       FontFamily="Segoe UI"
                       FontSize="11"
                       FontWeight="SemiBold"
                       Margin="0,0,0,3" />
            <TextBlock x:Name="ReminderMessage"
                       Text="Hey! Time for a water break?"
                       Foreground="#0F172A"
                       FontFamily="Segoe UI"
                       FontSize="14.5"
                       FontWeight="SemiBold"
                       TextWrapping="Wrap" />
          </StackPanel>
        </Border>
        <Polygon Points="138,0 158,0 148,11" Fill="#EBF6FBFF" Margin="0,-1,0,4" />
      </StackPanel>

${characterImageXaml}

      <!-- Compact Frosted Action Dock -->
      <Border x:Name="ActionDock"
              Visibility="Hidden"
              Background="#E8FFFFFF"
              BorderBrush="#FFFFFF"
              BorderThickness="1"
              CornerRadius="16"
              Padding="12,9">
        <Border.Effect>
          <DropShadowEffect BlurRadius="20" ShadowDepth="4" Opacity="0.16" Color="#0F2342" />
        </Border.Effect>
        <Grid>
          <Grid.ColumnDefinitions>
            <ColumnDefinition Width="*" />
            <ColumnDefinition Width="Auto" />
          </Grid.ColumnDefinitions>
          <StackPanel VerticalAlignment="Center">
            <TextBlock x:Name="CompanionLabel"
                       Text="$CompanionName"
                       Foreground="#0F172A"
                       FontFamily="Segoe UI"
                       FontSize="13"
                       FontWeight="SemiBold" />
            <TextBlock x:Name="NextLabel"
                       Text="Gentle nudge · no pressure"
                       Foreground="#475569"
                       FontFamily="Segoe UI"
                       FontSize="11" />
          </StackPanel>
          <StackPanel Grid.Column="1" Orientation="Horizontal" VerticalAlignment="Center">
            <Button x:Name="SnoozeBtn"
                    Content="+5m"
                    Margin="0,0,6,0"
                    Padding="10,5"
                    Background="#EFF4FB"
                    Foreground="#0F172A"
                    BorderBrush="#D5E1F2"
                    BorderThickness="1"
                    FontFamily="Segoe UI"
                    FontSize="12"
                    Cursor="Hand" />
            <Button x:Name="DoneBtn"
                    Content="Done"
                    Padding="12,5"
                    Background="#0066E6"
                    Foreground="#FFFFFF"
                    BorderThickness="0"
                    FontFamily="Segoe UI"
                    FontSize="12"
                    FontWeight="SemiBold"
                    Cursor="Hand" />
          </StackPanel>
        </Grid>
      </Border>
    </StackPanel>
  </Grid>
</Window>
"@

$reader = New-Object System.Xml.XmlNodeReader ([xml]$xaml)
$window = [Windows.Markup.XamlReader]::Load($reader)

${characterImageLoader}

$bubbleGroup = $window.FindName('BubbleGroup')
$actionDock = $window.FindName('ActionDock')
$spriteFlip = $window.FindName('SpriteFlip')
$spriteHop = $window.FindName('SpriteHop')
$titleBlock = $window.FindName('ReminderTitle')
$msgBlock = $window.FindName('ReminderMessage')
$nextLabel = $window.FindName('NextLabel')
$doneBtn = $window.FindName('DoneBtn')
$snoozeBtn = $window.FindName('SnoozeBtn')

$script:currentIndex = 0
$script:currentCategory = 'water'
$script:paused = $false
$script:completedCount = 0
$script:walkDirection = 'in'
$script:walkFrame = 0
$script:walkTotalFrames = 42

$walkTimer = New-Object System.Windows.Threading.DispatcherTimer
$walkTimer.Interval = [TimeSpan]::FromMilliseconds(32)

function Get-AnchorCoords {
  $workArea = [System.Windows.SystemParameters]::WorkArea
  $window.UpdateLayout()
  $w = if ($window.ActualWidth -gt 0) { $window.ActualWidth } else { 324 }
  $h = if ($window.ActualHeight -gt 0) { $window.ActualHeight } else { 420 }

  switch ($DockCorner) {
    'bottom-left' {
      return @{ Left = ($workArea.Left + 16); Top = ($workArea.Bottom - $h - 16); EdgeSign = -1 }
    }
    'top-right' {
      return @{ Left = ($workArea.Right - $w - 16); Top = ($workArea.Top + 16); EdgeSign = 1 }
    }
    default {
      return @{ Left = ($workArea.Right - $w - 16); Top = ($workArea.Bottom - $h - 16); EdgeSign = 1 }
    }
  }
}

$walkTimer.Add_Tick({
  $coords = Get-AnchorCoords
  $edgeOffset = 340.0 * $coords.EdgeSign
  $t = [Math]::Min(1.0, $script:walkFrame / [double]$script:walkTotalFrames)
  # 3 rhythmic footsteps (3 sine arches)
  $hop = -14.0 * [Math]::Abs([Math]::Sin($t * [Math]::PI * 3.0))
  if ($spriteHop) { $spriteHop.Y = $hop }

  if ($script:walkDirection -eq 'in') {
    $window.Left = $coords.Left + ($edgeOffset * (1.0 - $t))
    if ($spriteFlip) { $spriteFlip.ScaleX = if ($coords.EdgeSign -lt 0) { -1 } else { 1 } }
  } else {
    $window.Left = $coords.Left + ($edgeOffset * $t)
    if ($spriteFlip) { $spriteFlip.ScaleX = if ($coords.EdgeSign -lt 0) { 1 } else { -1 } }
  }

  $script:walkFrame++
  if ($script:walkFrame -gt $script:walkTotalFrames) {
    $walkTimer.Stop()
    if ($spriteHop) { $spriteHop.Y = 0 }
    if ($spriteFlip) { $spriteFlip.ScaleX = 1 }

    if ($script:walkDirection -eq 'in') {
      $window.Left = $coords.Left
      Set-SpriteForBreak $script:currentCategory $false
      $bubbleGroup.Visibility = 'Visible'
      $actionDock.Visibility = 'Visible'
      if ($SoundEnabled) {
        [System.Media.SystemSounds]::Asterisk.Play()
      }
    } else {
      $window.Hide()
    }
  }
})

function Start-Walk([string]$dir) {
  $walkTimer.Stop()
  Set-SpriteForBreak $script:currentCategory $true
  $coords = Get-AnchorCoords
  $window.Top = $coords.Top
  $script:walkDirection = $dir
  $script:walkFrame = 0
  $bubbleGroup.Visibility = 'Hidden'
  $actionDock.Visibility = 'Hidden'
  if ($dir -eq 'in') {
    $window.Left = $coords.Left + (340.0 * $coords.EdgeSign)
    $window.Show()
  }
  $walkTimer.Start()
}

$timer = New-Object System.Windows.Threading.DispatcherTimer

function Schedule-Next([int]$minutesOverride = 0) {
  $item = $Reminders[$script:currentIndex]
  $mins = if ($minutesOverride -gt 0) { $minutesOverride } else { [int]$item.Minutes }
  $timer.Stop()
  $timer.Interval = [TimeSpan]::FromMinutes($mins)
  if (-not $script:paused) {
    $timer.Start()
  }
}

function Show-Nudge {
  if ($script:paused) { return }
  $item = $Reminders[$script:currentIndex]
  $script:currentCategory = $item.Category
  $titleBlock.Text = $item.Title
  $msgBlock.Text = $item.Message
  $nextLabel.Text = "Completed today: $($script:completedCount) · Gentle nudge"
  Start-Walk 'in'
}

$timer.Add_Tick({
  $timer.Stop()
  Show-Nudge
})

$doneBtn.Add_Click({
  $script:completedCount++
  $script:currentIndex = ($script:currentIndex + 1) % $Reminders.Count
  Start-Walk 'out'
  Schedule-Next
})

$snoozeBtn.Add_Click({
  Start-Walk 'out'
  Schedule-Next 5
})

# Windows System Tray Icon
$notifyIcon = New-Object System.Windows.Forms.NotifyIcon
$notifyIcon.Icon = [System.Drawing.SystemIcons]::Information
$notifyIcon.Text = "Reminder Companion ($CompanionName)"
$notifyIcon.Visible = $true

$menu = New-Object System.Windows.Forms.ContextMenuStrip
$nudgeItem = $menu.Items.Add("Walk & nudge now")
$pauseItem = $menu.Items.Add("Pause reminders")
$exitItem = $menu.Items.Add("Exit")

$nudgeItem.Add_Click({ Show-Nudge })
$pauseItem.Add_Click({
  $script:paused = -not $script:paused
  if ($script:paused) {
    $timer.Stop()
    $walkTimer.Stop()
    $window.Hide()
    $pauseItem.Text = "Resume reminders"
  } else {
    $pauseItem.Text = "Pause reminders"
    Schedule-Next
  }
})
$exitItem.Add_Click({
  $timer.Stop()
  $walkTimer.Stop()
  $notifyIcon.Visible = $false
  $notifyIcon.Dispose()
  $window.Close()
  [System.Windows.Application]::Current.Shutdown()
})

$notifyIcon.ContextMenuStrip = $menu
$notifyIcon.Add_DoubleClick({ Show-Nudge })

$app = New-Object System.Windows.Application

# Walk 3 steps in on launch and ask the first reminder question
Show-Nudge
$app.Run() | Out-Null
`;
}

export function generateWindowsBatchLauncher(): string {
  return `@echo off
setlocal
powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "%~dp0ReminderCompanion-Windows.ps1"
`;
}

export function generatePortableWindowsHta(
  reminders: ReminderItem[],
  settings: DesktopSettings,
  companionSprites?: Record<string, string> | null
): string {
  const activeReminders = reminders.filter((r) => r.enabled);
  const effectiveReminders = activeReminders.length > 0 ? activeReminders : reminders.slice(0, 1);
  const companionName = getCompanionDisplayName(settings.companionId, settings.customNames);

  const serializedReminders = JSON.stringify(
    effectiveReminders.map((r) => ({
      title: r.title,
      message: r.message,
      category: r.category,
      minutes: Math.max(1, Math.round(r.intervalMinutes)),
    }))
  );

  const hasSprites = Boolean(companionSprites && Object.keys(companionSprites).length > 0);
  const serializedSprites = JSON.stringify(companionSprites ?? {});
  const initialSprite =
    companionSprites?.[effectiveReminders[0]?.category ?? 'water'] ??
    companionSprites?.walk ??
    companionSprites?.water ??
    '';

  const spriteMarkup = hasSprites
    ? `<div class="sprite-wrap"><img id="spriteImg" src="${initialSprite}" alt="${escapeHtml(companionName)}" class="sprite" /></div>`
    : '';
  const windowHeight = hasSprites ? 470 : 268;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta http-equiv="x-ua-compatible" content="ie=edge" />
  <title>Reminder Companion — ${escapeHtml(companionName)}</title>
  <HTA:APPLICATION
    ID="ReminderCompanion"
    APPLICATIONNAME="Reminder Companion"
    BORDER="thin"
    BORDERSTYLE="normal"
    CAPTION="yes"
    MAXIMIZEBUTTON="no"
    MINIMIZEBUTTON="yes"
    SCROLL="no"
    SINGLEINSTANCE="yes"
    SYSMENU="yes"
  />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Segoe UI", Arial, sans-serif;
      background: #EDF3FB;
      color: #0F172A;
      padding: 18px;
      overflow: hidden;
    }
    .bubble {
      background: #FFFFFF;
      color: #0F172A;
      border: 1px solid #D7E4F5;
      border-radius: 16px;
      padding: 14px 16px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      margin-bottom: 12px;
    }
    .bubble-title {
      font-size: 11px;
      color: #0066E6;
      margin-bottom: 4px;
      font-weight: 600;
    }
    .sprite-wrap {
      text-align: center;
      margin: 4px 0 10px 0;
    }
    .sprite {
      height: 196px;
      width: auto;
    }
    .meta {
      font-size: 12px;
      color: #475569;
      margin-bottom: 12px;
    }
    .timer {
      font-family: Consolas, monospace;
      font-size: 20px;
      font-weight: 600;
      color: #0F172A;
      margin-bottom: 8px;
    }
    .actions {
      display: flex;
      gap: 8px;
    }
    button {
      border: 0;
      border-radius: 10px;
      padding: 9px 14px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-primary {
      background: #0066E6;
      color: #FFFFFF;
    }
    .btn-secondary {
      background: #FFFFFF;
      color: #0F172A;
      border: 1px solid #D5E1F2;
    }
  </style>
</head>
<body>
  <div class="bubble">
    <div id="title" class="bubble-title">Water break</div>
    <div id="msg">Hey! Time for a water break?</div>
  </div>
  ${spriteMarkup}
  <div id="timer" class="timer">30:00</div>
  <div id="meta" class="meta">${escapeHtml(companionName)} · Gentle nudge · Completed today: 0</div>
  <div class="actions">
    <button class="btn-primary" onclick="markDone()">Done</button>
    <button class="btn-secondary" onclick="snooze()">Snooze 5m</button>
    <button class="btn-secondary" onclick="nextReminder()">Next</button>
  </div>
  <script>
    try {
      window.resizeTo(356, ${windowHeight});
      var x = screen.availWidth - 376;
      var y = screen.availHeight - ${windowHeight + 20};
      window.moveTo(x > 0 ? x : 20, y > 0 ? y : 20);
    } catch (e) {}

    var reminders = ${serializedReminders};
    var sprites = ${serializedSprites};
    var idx = 0;
    var doneCount = 0;
    var remainingSeconds = reminders[0].minutes * 60;

    function pad(n) { return n < 10 ? "0" + n : "" + n; }

    function render() {
      var item = reminders[idx];
      document.getElementById("title").innerText = item.title;
      document.getElementById("msg").innerText = item.message;
      var spriteEl = document.getElementById("spriteImg");
      if (spriteEl) {
        var nextSrc = sprites[item.category] || (item.category !== "water" ? sprites.walk : sprites.water) || sprites.custom || sprites.water;
        if (nextSrc) spriteEl.src = nextSrc;
      }
      var mins = Math.floor(remainingSeconds / 60);
      var secs = remainingSeconds % 60;
      document.getElementById("timer").innerText = pad(mins) + ":" + pad(secs);
      document.getElementById("meta").innerText = "${escapeHtml(companionName)} · Gentle nudge · Completed today: " + doneCount;
    }

    function markDone() {
      doneCount++;
      idx = (idx + 1) % reminders.length;
      remainingSeconds = reminders[idx].minutes * 60;
      render();
    }

    function snooze() {
      remainingSeconds = 5 * 60;
      render();
    }

    function nextReminder() {
      idx = (idx + 1) % reminders.length;
      remainingSeconds = reminders[idx].minutes * 60;
      render();
    }

    setInterval(function () {
      if (remainingSeconds > 0) {
        remainingSeconds--;
        render();
      } else {
        try { window.focus(); } catch (e) {}
        remainingSeconds = reminders[idx].minutes * 60;
        render();
      }
    }, 1000);

    render();
  </script>
</body>
</html>
`;
}
