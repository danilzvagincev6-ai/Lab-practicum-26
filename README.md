# Campus Planner

Campus Planner - мобильное приложение для планирования учебных задач.

## Предметная ветка

Campus Planner

## Возможности

- вход и выход из учётной записи;
- загрузка, просмотр, создание, редактирование и удаление задач;
- фильтрация задач по статусу;
- переключение статуса задач;
- свайп вправо для изменения статуса и свайп влево для удаления;
- светлая и тёмная темы;
- пустые состояния, сетевые ошибки, ошибка 404 и завершение неавторизованной сессии;
- сохранение незавершённой формы в виде черновика;
- собственная функция: сортировка задач по приоритету.

## Стек технологий

- Expo и React Native;
- Expo Router;
- TypeScript;
- TanStack React Query;
- Expo SecureStore;
- React Native Reanimated;
- React Native Gesture Handler;
- AsyncStorage.

## Запуск

Требуется Node.js 20 или новее.

```powershell
npm install
npm run start
```

Для запуска на Android с запущенным эмулятором:

```powershell
npm run android
```

Для запуска в браузере:

```powershell
npm run web
```

Перед первым запуском установите зависимости и создайте файл `.env` на основе `.env.example`.

## Учебный API

Адрес сервера задаётся переменной `EXPO_PUBLIC_API_URL`:

```env
EXPO_PUBLIC_API_URL=https://campus-api.mkseva.workers.dev
```

При запуске из PowerShell переменную можно задать так:

```powershell
$env:EXPO_PUBLIC_API_URL="https://campus-api.mkseva.workers.dev"
npm run start
```

Test credentials are not listed because their publication has not been approved by the instructor.

## Собственная функция

Кнопка «Сортировка: по приоритету» переключает порядок списка:
высокий приоритет отображается первым, затем средний и низкий. Повторное
нажатие возвращает исходный порядок ответа API. Фильтр статуса применяется до
сортировки. Пустой или ошибочный ответ списка сохраняет штатное пустое или
ошибочное состояние.

## Скриншоты

Добавьте перед демонстрацией в папку `screenshots/`:

1. `screenshots/login.png` - вход;
2. `screenshots/tasks.png` - список задач;
3. `screenshots/details.png` - просмотр задачи;
4. `screenshots/theme.png` - тёмная тема;
5. `screenshots/swipe.png` - свайп-жест.

## Android APK

Конфигурация установки находится в `eas.json` в профиле `preview`.
Сборка использует внутреннее распространение и формат `apk`.

Команда сборки:

```powershell
npx eas-cli build --platform android --profile preview
```

После входа в аккаунт Expo и создания проекта ожидаемый файл APK можно загрузить
со страницы сборки EAS. Реестр сборок и последний файл APK должны быть добавлены
в README перед сдачей.

Дата подготовки конфигурации сборки: 04.12.2026.

Текущая сборка APK (preview, Android):
https://expo.dev/accounts/zvdanrm/projects/campus-planner/builds/215ff1a7-a30d-45ed-a21c-f68c9198360b

Если аккаунт EAS недоступен, альтернативная сборка запускается локальным Android-проектом:

```powershell
npx expo prebuild --platform android
cd android
.\gradlew assembleRelease
```
