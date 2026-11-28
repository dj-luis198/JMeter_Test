/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.24828636709825, "KoPercent": 1.7517136329017517};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7722222222222223, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.6785714285714286, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e3a03693-28a0-4da5-8343-beedfd927c22"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f8dbf907-d10b-4e9a-a71a-672cc859cd99"], "isController": false}, {"data": [0.8928571428571429, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/611f5dd7-5ca7-4efe-8ca0-4847719efca0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/94f05906-d6b8-408b-b9a3-dcbed6e4289e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=22a2d564-b133-4092-9e22-ff0887606328"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.75, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8695652173913043, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.043478260869565216, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=94f05906-d6b8-408b-b9a3-dcbed6e4289e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9a190009-c6c2-4424-8e90-6e3056cda675"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d4a18683-c986-4288-a88f-6f8c7ed525e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5875c16c-31bf-4b5c-8fe7-d68534c107f2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/1825dfa7-1b4a-4670-b293-26d26c46298e"], "isController": false}, {"data": [0.6470588235294118, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=11b184dc-3055-4856-ae23-a5b2593bf665"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e4a6b4a0-e4f3-4aba-8469-da58a2497899"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/31647522-9084-4116-994c-efd75af6145a"], "isController": false}, {"data": [0.3125, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/05ed9cb8-b4fe-4f5a-9b5f-a92f40d5d40e"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=31647522-9084-4116-994c-efd75af6145a"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c93244d6-3287-4081-ac47-6878fca52dbb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3125, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=611f5dd7-5ca7-4efe-8ca0-4847719efca0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f8dbf907-d10b-4e9a-a71a-672cc859cd99"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.45652173913043476, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9a190009-c6c2-4424-8e90-6e3056cda675"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a3328b54-c8e4-47e0-8b5c-36e7e888edcf"], "isController": false}, {"data": [0.2966101694915254, 500, 1500, "addBook"], "isController": true}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9364161849710982, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/22a2d564-b133-4092-9e22-ff0887606328"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a3328b54-c8e4-47e0-8b5c-36e7e888edcf"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e4a6b4a0-e4f3-4aba-8469-da58a2497899"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c93244d6-3287-4081-ac47-6878fca52dbb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/11b184dc-3055-4856-ae23-a5b2593bf665"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d4a18683-c986-4288-a88f-6f8c7ed525e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=05ed9cb8-b4fe-4f5a-9b5f-a92f40d5d40e"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1825dfa7-1b4a-4670-b293-26d26c46298e"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1313, 23, 1.7517136329017517, 380.5239908606248, 125, 2217, 135.0, 1008.2000000000003, 1149.8999999999999, 1544.7799999999977, 5.17224399755766, 729.0636433076953, 3.786160375755845], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 55, 0, 0.0, 1861.7454545454548, 1519, 2515, 1803.0, 2258.4, 2336.0, 2515.0, 0.23805710773599034, 286.462486933911, 1.1705249389167103], "isController": true}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 573.7857142857142, 133, 1019, 502.5, 960.5, 1019.0, 1019.0, 0.09673184550542388, 0.01826542311545637, 0.06541679981690043], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 573.7857142857142, 133, 1019, 502.5, 960.5, 1019.0, 1019.0, 0.0994078134541375, 0.018770713659343623, 0.067226475407217], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 176.0, 126, 403, 131.0, 397.4, 403.0, 403.0, 0.07927329702305455, 0.035219420908565245, 0.04442729123144072], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 146.88235294117644, 127, 383, 129.0, 210.19999999999985, 383.0, 383.0, 0.07927181840225318, 0.058911966605580735, 0.039790736971443495], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e3a03693-28a0-4da5-8343-beedfd927c22", 1, 0, 0.0, 231.0, 231, 231, 231.0, 231.0, 231.0, 231.0, 4.329004329004329, 1.3824066558441557, 2.58302895021645], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 295.00000000000006, 127, 899, 131.0, 889.4, 899.0, 899.0, 0.07927181840225318, 2.7610345205453903, 0.04587911135125809], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 277.4117647058824, 126, 1132, 129.0, 935.1999999999998, 1132.0, 1132.0, 0.07927366668687368, 8.41068648372325, 0.04580276536859924], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f8dbf907-d10b-4e9a-a71a-672cc859cd99", 3, 0, 0.0, 358.0, 238, 507, 329.0, 507.0, 507.0, 507.0, 0.055278141180372574, 0.035538518499751245, 0.03544854756684049], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 313.07142857142856, 130, 1044, 234.5, 739.5, 1044.0, 1044.0, 0.09733645737010797, 0.20337724916742567, 0.06291970915518907], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/611f5dd7-5ca7-4efe-8ca0-4847719efca0", 3, 0, 0.0, 623.3333333333334, 234, 1197, 439.0, 1197.0, 1197.0, 1197.0, 0.03202288568897239, 0.026696162190578864, 0.02053550937736836], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/94f05906-d6b8-408b-b9a3-dcbed6e4289e", 3, 0, 0.0, 802.0, 483, 1044, 879.0, 1044.0, 1044.0, 1044.0, 0.025360756764981868, 0.025435055857066773, 0.01626324571191871], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 129.1875, 126, 135, 129.0, 133.6, 135.0, 135.0, 0.08700049481531427, 0.06465564116645912, 0.04367017024909329], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 8, 0, 0.0, 795.625, 627, 953, 879.5, 953.0, 953.0, 953.0, 0.037427250781293865, 11.004854431386493, 0.021345228961206657], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 128.4375, 125, 139, 128.0, 132.70000000000002, 139.0, 139.0, 0.08700144096136592, 0.02327968244474049, 0.049618009298279], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 8, 0, 0.0, 1089.875, 876, 1210, 1143.0, 1210.0, 1210.0, 1210.0, 0.03742812630121221, 33.677893837459, 0.02130917737656906], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 8, 0, 0.0, 289.0, 128, 401, 378.5, 401.0, 401.0, 401.0, 0.03751148789316728, 0.06637775006095617, 0.020770521128345557], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=22a2d564-b133-4092-9e22-ff0887606328", 1, 0, 0.0, 494.0, 494, 494, 494.0, 494.0, 494.0, 494.0, 2.0242914979757085, 0.36571672570850206, 1.3956540991902835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 128.7333333333333, 126, 133, 128.0, 133.0, 133.0, 133.0, 0.07415720338354599, 0.05511096853015479, 0.03722343997963149], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 144.33333333333334, 125, 380, 127.0, 231.2000000000001, 380.0, 380.0, 0.07415903652579746, 0.019843335945379396, 0.04229382551861886], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 217.20000000000002, 126, 438, 129.0, 411.0, 438.0, 438.0, 0.07415683676597092, 0.019987584909578096, 0.04359610911436962], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 181.33333333333331, 126, 413, 127.0, 402.2, 413.0, 413.0, 0.07415903652579746, 0.019988177813593844, 0.04366982326665612], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 8, 0, 0.0, 205.125, 127, 485, 129.0, 485.0, 485.0, 485.0, 0.037559038113033925, 0.027912527347674628, 0.021090280190424325], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 710.6470588235295, 126, 1388, 885.0, 1329.6, 1388.0, 1388.0, 0.08157702790894085, 38.87083990898163, 0.04424691506871665], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 144.56250000000003, 125, 381, 128.5, 208.1000000000002, 381.0, 381.0, 0.08700191404210893, 0.02344973464416217, 0.051147609622411695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 516.1764705882352, 127, 1020, 629.0, 1011.2, 1020.0, 1020.0, 0.08147068972127439, 12.692438935920908, 0.04426879906212859], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 160.50000000000003, 127, 396, 128.0, 383.40000000000003, 396.0, 396.0, 0.08700096788576774, 0.02344947962546083, 0.05123201526866986], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 510.07142857142856, 132, 1069, 489.0, 934.5, 1069.0, 1069.0, 0.09915435500092072, 0.018722854282051647, 0.06785737841197219], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 366.2, 254, 567, 260.0, 551.4, 567.0, 567.0, 0.07410884118475333, 0.11485422945332378, 0.16667252075047553], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 0, 0.0, 395.1739130434783, 141, 796, 386.0, 617.4000000000001, 762.5999999999995, 796.0, 0.0994732244029444, 0.06110220522407425, 0.044976662986878184], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 144.41176470588235, 127, 393, 128.0, 184.99999999999983, 393.0, 393.0, 0.08157624499745673, 0.06062453363580525, 0.040947451102239026], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 218.70588235294116, 126, 401, 129.0, 389.0, 401.0, 401.0, 0.08157820230434427, 0.08669558493970411, 0.042897912677732505], "isController": false}, {"data": ["login", 23, 0, 0.0, 2154.7391304347825, 1241, 3631, 2057.0, 2940.6, 3492.999999999998, 3631.0, 0.09718912157936548, 40.5726700624757, 0.20269329410907155], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 148.74999999999997, 128, 386, 132.5, 219.40000000000018, 386.0, 386.0, 0.08208959052686125, 0.06645729545582811, 0.029180284132595213], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=94f05906-d6b8-408b-b9a3-dcbed6e4289e", 1, 0, 0.0, 544.0, 544, 544, 544.0, 544.0, 544.0, 544.0, 1.838235294117647, 0.33210305606617646, 1.2673770680147058], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9a190009-c6c2-4424-8e90-6e3056cda675", 1, 0, 0.0, 800.0, 800, 800, 800.0, 800.0, 800.0, 800.0, 1.25, 0.225830078125, 0.86181640625], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d4a18683-c986-4288-a88f-6f8c7ed525e8", 3, 0, 0.0, 456.3333333333333, 235, 655, 479.0, 655.0, 655.0, 655.0, 0.040800783375040804, 0.025380956064356433, 0.026164564859645304], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5875c16c-31bf-4b5c-8fe7-d68534c107f2", 1, 0, 0.0, 399.0, 399, 399, 399.0, 399.0, 399.0, 399.0, 2.506265664160401, 0.8003406954887218, 1.495437813283208], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1825dfa7-1b4a-4670-b293-26d26c46298e", 3, 0, 0.0, 524.0, 226, 903, 443.0, 903.0, 903.0, 903.0, 0.01830920586871079, 0.02524071837694993, 0.011741255065546958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 879.0588235294117, 256, 1519, 1128.0, 1459.0, 1519.0, 1519.0, 0.08141957422352068, 51.62732509758376, 0.17208584526688858], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=11b184dc-3055-4856-ae23-a5b2593bf665", 1, 0, 0.0, 468.0, 468, 468, 468.0, 468.0, 468.0, 468.0, 2.136752136752137, 0.38603432158119655, 1.473190438034188], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e4a6b4a0-e4f3-4aba-8469-da58a2497899", 3, 0, 0.0, 381.66666666666663, 224, 695, 226.0, 695.0, 695.0, 695.0, 0.02895669044332693, 0.024140001375442796, 0.01856923182726369], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 504.5882352941176, 259, 1261, 509.0, 1074.6, 1261.0, 1261.0, 0.07922305484099468, 11.258725640366942, 0.1757898057986616], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 2, 20.0, 1063.1999999999998, 130, 1525, 1282.0, 1509.2, 1525.0, 1525.0, 0.046755189826070694, 44.75087154596035, 0.090537954986441], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/31647522-9084-4116-994c-efd75af6145a", 3, 0, 0.0, 398.33333333333337, 221, 728, 246.0, 728.0, 728.0, 728.0, 0.07856693903205532, 0.035549493897967736, 0.050383095668342766], "isController": false}, {"data": ["register", 24, 9, 37.5, 748.8333333333331, 178, 2217, 760.0, 1201.0, 2026.0, 2217.0, 0.09861973463073073, 0.030674204570202868, 0.04449445058534922], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/05ed9cb8-b4fe-4f5a-9b5f-a92f40d5d40e", 3, 0, 0.0, 317.3333333333333, 233, 458, 261.0, 458.0, 458.0, 458.0, 0.017692956434043606, 0.024391168781957902, 0.011346069067404266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 308.1875, 254, 529, 260.0, 515.7, 529.0, 529.0, 0.08693903943228808, 0.13473853083890738, 0.19552793731695256], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 164.5625, 128, 407, 132.0, 390.20000000000005, 407.0, 407.0, 0.10220442161879029, 0.0793481593622444, 0.03633047799730436], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=31647522-9084-4116-994c-efd75af6145a", 1, 0, 0.0, 269.0, 269, 269, 269.0, 269.0, 269.0, 269.0, 3.717472118959108, 0.6716136152416357, 2.5630227695167282], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 21, 0, 0.0, 381.4285714285715, 256, 1245, 263.0, 730.4000000000002, 1198.4999999999993, 1245.0, 0.11425338135602442, 6.677532072556338, 0.25556649444782975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 5, 0, 0.0, 128.8, 128, 129, 129.0, 129.0, 129.0, 129.0, 0.030973752841841822, 0.02301857999281409, 0.015547372031940135], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 5, 0, 0.0, 129.8, 128, 133, 129.0, 133.0, 133.0, 133.0, 0.03097413659594239, 0.008288001393836146, 0.017664937277373394], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c93244d6-3287-4081-ac47-6878fca52dbb", 1, 0, 0.0, 484.0, 484, 484, 484.0, 484.0, 484.0, 484.0, 2.066115702479339, 0.37327285640495866, 1.4244899276859504], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 5, 0, 0.0, 185.4, 126, 419, 127.0, 419.0, 419.0, 419.0, 0.03091840015830221, 0.008333475042667392, 0.018176637593064385], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 5, 0, 0.0, 129.0, 127, 132, 128.0, 132.0, 132.0, 132.0, 0.030974328476558628, 0.008348549472197443, 0.01823976569469224], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 132.0, 132, 132, 132.0, 132.0, 132.0, 132.0, 7.575757575757576, 2.234256628787879, 4.683061079545454], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 1228.6181818181815, 996, 1976, 1047.0, 1721.4, 1812.2, 1976.0, 0.24508165675199964, 293.2028656451218, 0.4839405370630306], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 9, 37.5, 748.8333333333331, 178, 2217, 760.0, 1201.0, 2026.0, 2217.0, 0.09726680284019065, 0.03025339521933664, 0.04388404581266414], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=611f5dd7-5ca7-4efe-8ca0-4847719efca0", 1, 0, 0.0, 432.0, 432, 432, 432.0, 432.0, 432.0, 432.0, 2.314814814814815, 0.41820384837962965, 1.5959563078703705], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 129.0, 125, 132, 129.0, 132.0, 132.0, 132.0, 0.04314276557453837, 0.011628323533762294, 0.025405359024850232], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 164.7142857142857, 126, 384, 128.0, 384.0, 384.0, 384.0, 0.043141967890049614, 0.011628108532864934, 0.0253627584666112], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 273.62500000000006, 126, 913, 129.0, 911.6, 913.0, 913.0, 0.10261541026923718, 11.565891619688049, 0.05922432370031169], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 273.625, 125, 882, 128.5, 699.3000000000002, 882.0, 882.0, 0.10243212271368302, 3.7889632188654363, 0.05921857094384799], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 127.71428571428571, 126, 130, 127.0, 130.0, 130.0, 130.0, 0.043141967890049614, 0.011543846876829682, 0.02460440356229392], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 131.12500000000003, 127, 152, 129.0, 142.9, 152.0, 152.0, 0.10261541026923718, 0.07626008517079053, 0.05150812585780069], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f8dbf907-d10b-4e9a-a71a-672cc859cd99", 1, 0, 0.0, 429.0, 429, 429, 429.0, 429.0, 429.0, 429.0, 2.331002331002331, 0.4211283508158508, 1.6071168414918415], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 129.28571428571428, 125, 133, 129.0, 133.0, 133.0, 133.0, 0.043140372609561134, 0.03206037456628518, 0.021654444845033618], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 179.50000000000003, 126, 433, 128.0, 411.3, 433.0, 433.0, 0.10241573105629025, 0.04663216270019075, 0.057333806472674206], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 180.85714285714286, 128, 478, 131.0, 478.0, 478.0, 478.0, 0.04192721435587819, 0.03300130348714632, 0.014903814478066078], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 495.3571428571429, 130, 728, 485.0, 711.5, 728.0, 728.0, 0.09623382068889669, 0.017983426731693234, 0.06549619060139264], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 0, 0.0, 1030.7391304347827, 787, 1812, 955.0, 1413.0000000000005, 1752.5999999999992, 1812.0, 0.09920164243414951, 0.051344600087987545, 0.0456288804555512], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 295.7142857142857, 253, 512, 260.0, 512.0, 512.0, 512.0, 0.04310636804217034, 0.0668064512528558, 0.09694723203234208], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9a190009-c6c2-4424-8e90-6e3056cda675", 3, 0, 0.0, 377.6666666666667, 224, 524, 385.0, 524.0, 524.0, 524.0, 0.01701181754258625, 0.02345216383230884, 0.01090927101526527], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a3328b54-c8e4-47e0-8b5c-36e7e888edcf", 1, 0, 0.0, 568.0, 568, 568, 568.0, 568.0, 568.0, 568.0, 1.7605633802816902, 0.31807053257042256, 1.2138259242957747], "isController": false}, {"data": ["addBook", 59, 10, 16.949152542372882, 1130.898305084746, 642, 2512, 1018.0, 1940.0, 2076.0, 2512.0, 0.27907724763612113, 80.28458285194479, 1.016168040274631], "isController": true}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 226.69090909090906, 126, 617, 131.0, 524.2, 534.0, 617.0, 0.24603987635377847, 0.18284799404807173, 0.11893529179210972], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 766.909090909091, 622, 1138, 642.0, 1043.0, 1064.3999999999999, 1138.0, 0.2459749552772809, 72.32480398870752, 0.12370810739042934], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 199.90909090909088, 127, 490, 130.0, 393.4, 444.79999999999995, 490.0, 0.24652180149168101, 0.4362280315458261, 0.11989048549107142], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 993.4545454545454, 866, 1409, 895.0, 1194.8, 1304.6, 1409.0, 0.24570244094206783, 221.08348825849458, 0.12333110805099888], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 21, 0, 0.0, 144.28571428571433, 127, 393, 132.0, 140.6, 367.89999999999964, 393.0, 0.10859166946764227, 0.08112561244408822, 0.038600945006075964], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 10, 5.780346820809249, 180.93063583815024, 127, 961, 133.0, 260.59999999999997, 360.99999999999983, 931.3999999999996, 0.7173987866422834, 1.50791756341515, 0.34555431755885363], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 5, 0, 0.0, 186.6, 130, 406, 133.0, 406.0, 406.0, 406.0, 0.031531020217690164, 0.02441806546155107, 0.01120829234300705], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 132.41176470588238, 128, 144, 132.0, 138.4, 144.0, 144.0, 0.08046042293784669, 0.06529551900522519, 0.02860116596618769], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/22a2d564-b133-4092-9e22-ff0887606328", 3, 0, 0.0, 382.6666666666667, 218, 495, 435.0, 495.0, 495.0, 495.0, 0.024479804161566705, 0.024710896062831497, 0.01569831191350469], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 5, 0, 0.0, 318.6, 259, 548, 262.0, 548.0, 548.0, 548.0, 0.030893565488180123, 0.047878992607169775, 0.06948035285085823], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a3328b54-c8e4-47e0-8b5c-36e7e888edcf", 3, 0, 0.0, 324.3333333333333, 237, 487, 249.0, 487.0, 487.0, 487.0, 0.03862992531547772, 0.02483531982359001, 0.024772445596188516], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 459.6875, 255, 1046, 388.5, 1044.6, 1046.0, 1046.0, 0.1023312334111477, 15.441735653640755, 0.22687254165200987], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e4a6b4a0-e4f3-4aba-8469-da58a2497899", 1, 0, 0.0, 443.0, 443, 443, 443.0, 443.0, 443.0, 443.0, 2.257336343115124, 0.40781955417607224, 1.5563275959367946], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 151.53333333333333, 129, 401, 131.0, 260.6000000000001, 401.0, 401.0, 0.07551159102922299, 0.06260677810918976, 0.026842010873669105], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c93244d6-3287-4081-ac47-6878fca52dbb", 3, 0, 0.0, 316.6666666666667, 228, 441, 281.0, 441.0, 441.0, 441.0, 0.02530086950654871, 0.025374993147681178, 0.016224841447884428], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 147.2941176470588, 128, 382, 132.0, 193.99999999999983, 382.0, 382.0, 0.08073938277116559, 0.06268340752253579, 0.028700327469437768], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/11b184dc-3055-4856-ae23-a5b2593bf665", 3, 0, 0.0, 344.0, 227, 450, 355.0, 450.0, 450.0, 450.0, 0.05322074189714204, 0.034562298204686974, 0.034129186698362575], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d4a18683-c986-4288-a88f-6f8c7ed525e8", 1, 0, 0.0, 1069.0, 1069, 1069, 1069.0, 1069.0, 1069.0, 1069.0, 0.9354536950420954, 0.16900286482694107, 0.6449514733395697], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 21, 0, 0.0, 141.47619047619045, 128, 379, 129.0, 133.8, 354.49999999999966, 379.0, 0.11433362551926521, 0.08496864162125081, 0.05739012062197492], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 21, 0, 0.0, 190.9047619047619, 126, 400, 130.0, 394.4, 399.5, 400.0, 0.1143379830779785, 0.03877197603258088, 0.06475111411475178], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=05ed9cb8-b4fe-4f5a-9b5f-a92f40d5d40e", 1, 0, 0.0, 514.0, 514, 514, 514.0, 514.0, 514.0, 514.0, 1.9455252918287937, 0.3514865029182879, 1.3413484922178989], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 21, 0, 0.0, 224.33333333333334, 127, 1117, 129.0, 396.0, 1045.2999999999988, 1117.0, 0.11433985070482351, 4.928550567139271, 0.06675141767802986], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 21, 0, 0.0, 176.33333333333331, 125, 632, 127.0, 395.40000000000003, 608.6999999999997, 632.0, 0.11433860561348107, 1.6302715712030056, 0.06686234959028667], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1825dfa7-1b4a-4670-b293-26d26c46298e", 1, 0, 0.0, 495.0, 495, 495, 495.0, 495.0, 495.0, 495.0, 2.0202020202020203, 0.36497790404040403, 1.392834595959596], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 39.130434782608695, 0.6854531607006854], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 4.3478260869565215, 0.07616146230007616], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 4.3478260869565215, 0.07616146230007616], "isController": false}, {"data": ["401/Unauthorized", 12, 52.17391304347826, 0.913937547600914], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1313, 23, "401/Unauthorized", 12, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 10, "401/Unauthorized", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
