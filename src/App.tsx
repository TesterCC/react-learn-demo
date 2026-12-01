// ============================================================================
// App.tsx —— 一个最小可运行的「聊天界面」组件，用来练习 React 的核心概念
// ----------------------------------------------------------------------------
// 本文件涉及的知识点（复习时可按顺序对照）：
//   1. TypeScript 类型别名（type）描述数据结构
//   2. 数组 + 对象构成的「数据源」（state 的初始形态，这里先用常量代替）
//   3. 函数式组件（function Component() { ... }）与 JSX 语法
//   4. 组件的 props：父组件把数据传进子组件
//   5. 列表渲染：用 map() 把数组映射成一组 JSX 元素
//   6. 列表渲染必须有的 key
//   7. 条件渲染 / 三元表达式
//   8. useState：给组件添加「会变化的状态」（组件自己的数据）
//   9. 受控组件：value + onChange 让 React 接管输入框的值（含 label 的可访问性写法）
//  10. 组件的组合：一个大页面由多个小组件拼装而成
// ============================================================================

// 【知识点 8】useState 是 React 官方提供的一个 Hook（钩子函数）。
// Hook 只能写在组件函数的「最顶层」：不能放进 if、for、回调里，否则 React 无法稳定地对应状态。
import { useState } from 'react'

// 【知识点 1】TypeScript 的 type 关键字：定义一个「类型别名」。
// 它本身不会生成任何运行时代码，只在编译期帮你检查数据格式。
// 这里把「一条聊天消息」的形状描述出来：必须有 id / role / content 三个字段。
// 注意 role 用的是字面量联合类型 'user' | 'assistant'，
// 意思是 role 只能是这两个字符串之一，写错（比如 'system'）会直接报类型错误。
type Message = {
  id: string // 唯一标识，React 渲染列表时需要它来区分每一条消息
  role: 'user' | 'assistant' // 消息的发送方：用户 or AI 助手
  content: string // 消息正文
}

// 【知识点 2】声明一个 Message 类型的数组，作为示例数据。
// 加上 : Message[] 的注解后，如果数组里少了 content 或 role 拼错，编辑器就会提示错误。
// 真实项目里这些数据通常来自接口请求或 useState 的状态，这里为了先跑通界面而写死。
const sampleMessages: Message[] = [
  { id: 'm1', role: 'user', content: '帮我总结今天的待办。' },
  { id: 'm2', role: 'assistant', content: '今天的待办是完成 React 第一课。' },
  { id: 'm3', role: 'assistant', content: '推进今日的学习任务。' },
]

// 【知识点 3 + 4】函数式组件 MessageList。
// - 组件本质就是一个「返回 JSX 的普通函数」，函数名必须大写开头（React 靠大小写区分组件和原生标签）。
// - 参数是一个对象，里面装着父组件传下来的 props。
// - { messages }: { messages: Message[] } 是 TypeScript 的「解构 + 类型注解」写法：
//   解构出 messages 字段，并声明它的类型必须是 Message 数组。
// - 这样 MessageList 不关心数据从哪来，只负责「拿到 messages 就画出来」，方便复用。
function MessageList({ messages }: { messages: Message[] }) {
  // 返回 JSX。JSX 看起来像 HTML，其实是 JavaScript 语法糖，最终会被编译成函数调用。
  // 注意：JSX 里只能有一个根元素（这里的根是 <ul>）。
  return (
    <ul>
      {/*
        【知识点 5】列表渲染：用花括号 {} 在 JSX 中嵌入 JavaScript 表达式。
        messages.map(...) 会把「消息数组」转换成「JSX 元素数组」，React 会依次渲染它们。
        箭头函数 (message) => (...) 对每条消息做一次转换，返回一个 <li>。
      */}
      {messages.map((message) => (
        // 【知识点 6】key 是 React 列表渲染的特殊属性（不会出现在真实 DOM 上）。
        // React 用它来识别「哪一项是哪一个」，从而高效地增删改。
        // 最佳实践是用数据自带的稳定唯一值（这里是 id），不要用数组下标。
        <li key={message.id}>
          {/*
            【知识点 7】条件渲染：三元表达式 message.role === 'user' ? '你' : 'Agent'
            等于「如果是 user 就显示『你』，否则显示『Agent』」。
            {' · '} 这种写法是因为 JSX 里直接写空格/特殊符号容易被忽略，
            用字符串表达式可以保证这个分隔符一定被渲染出来。
          */}
          <strong>{message.role === 'user' ? '你' : 'Agent'}</strong>
          {' · '}
          {message.content}
        </li>
      ))}
    </ul>
  )
}

// 输入区组件：现在有了「自己的状态」——用户正在输入的文字。
// 拆成独立组件的好处是：输入框的内容变化只会重渲染这一小块，不会牵连整个消息列表。
function Composer() {
  // 【知识点 8】useState 的用法：const [当前值, 修改函数] = useState(初始值)
  // - text 就是「当前值」，只能在渲染时读取，不能直接写 text = 'xxx'（那样 React 不会重新渲染）。
  // - setText 是「修改函数」，调用它 → React 更新状态 → 重新执行 Composer 函数 → 界面刷新。
  // - useState('') 表示初始值为空字符串；TypeScript 会自动把类型推断成 string。
  // - 所谓「状态」，就是组件需要记住、并且变化后要反映到界面上的数据。
  const [text, setText] = useState('')

  return (
    <div>
      {/*
        【知识点 9】可访问性（a11y）的标准写法：
        <label htmlFor="id"> 会和 id 相同的 <input> 关联起来，
        点击文字也能聚焦输入框，读屏软件也能正确播报。
        注意 JSX 里用的是 htmlFor 而不是 HTML 的 for（for 是 JS 保留字）。
      */}
      <label htmlFor="chat-message">消息</label>
      {/*
        【知识点 9】受控组件：把输入框的「值」交给 React 状态托管。
        - value={text}：输入框显示的内容永远等于状态 text（单一数据源）。
        - onChange={...}：用户每敲一个字符就触发一次，event.target.value 是输入框最新的值，
          我们把它写回状态；状态变了 → 组件重渲染 → value 更新 → 你会看到新字符。
        - 两个属性必须成对出现：只写 value 不写 onChange，输入框会变成「只读」且报警告。
        - 好处：任何时候都能直接读到 text 来校验 / 提交，不用去 DOM 里取值。
      */}
      <input id="chat-message" type="text" placeholder="输入消息" value={text} onChange={(event) => setText(event.target.value)} />
      {/*
        【知识点 9 延伸】派生值：disabled 的值不单独存一个状态，而是由 text 现场算出来。
        - text.trim() === '' 表示「去掉首尾空格后是否为空」。
        - 好处：不存冗余状态，就不会出现「text 有内容但 disabled 还是 true」这种两处数据不同步的 bug。
        - 记忆点：能用已有状态算出来的东西，就不要再塞进 useState。
        - 因为每次输入都会触发重渲染，这行表达式也会重新求值，按钮会实时在「可点 / 不可点」之间切换。
        后续练习（还剩两步）：
        1. 加 onClick 事件：点击后清空输入框 setText('')；
        2. 状态提升：Composer 拿不到消息列表，需要通过 props 回调
           （比如 onSend={addMessage}）把新消息交给父组件 ChatPage 去更新列表。
      */}
      <button type="button" disabled={text.trim() === ''}>
        发送
      </button>
    </div>
  )
}

// 【知识点 10】页面级组件：负责「组合」而不是「做事」。
// - export default 表示这是本文件的默认导出，其他文件可以 import ChatPage from './App'
// - 这个组件把数据（sampleMessages）传给 MessageList，把输入区 Composer 摆进来，
//   形成一个完整的聊天页面结构：标题 → 消息列表 → 输入框。
export default function ChatPage() {
  return (
    <main>
      {/* <main> 是语义化标签，表示页面主要内容区域 */}
      <h1>Agent 聊天</h1>

      {/* 这里就是「props 传值」：把 sampleMessages 作为 messages 属性交给子组件。
          以后如果把数据换成 useState，只需要改这一行的来源，子组件不用动。 */}
      <MessageList messages={sampleMessages} />

      {/* 无参数组件，直接以自闭合标签形式使用 */}
      <Composer />
    </main>
  )
}
