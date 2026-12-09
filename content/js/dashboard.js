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

    var data = {"OkPercent": 96.66408068269976, "KoPercent": 3.335919317300233};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7277227722772277, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1d19b820-2973-4cd4-bfa9-ff62f7b484cf"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/abb5bce1-ad04-4d31-83cb-3d1e5a56b893"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4ab6b18b-f05c-4436-abd6-fce806d09610"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6e072e8c-b978-40e6-9ba9-83ca45c122b1"], "isController": false}, {"data": [0.38235294117647056, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.38235294117647056, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f6f88b62-29d6-487c-b1f6-0583c2718da6"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.6764705882352942, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d66384be-d5c1-40a3-8380-637d631efe55"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/48b7847b-4ca4-4f29-a848-c42941f0dad1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=67cebab0-c5d6-47c0-967b-ee32468ff4c6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5588235294117647, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.020833333333333332, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6642b06c-c5ab-480b-a219-8840117b5e8f"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6e072e8c-b978-40e6-9ba9-83ca45c122b1"], "isController": false}, {"data": [0.5555555555555556, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/9d43012d-48ac-4373-a27d-659ae4cbd0ba"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6a820677-fd89-4970-99a3-c86d1d565ec6"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.15789473684210525, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.24, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=71ab6b54-b22a-4a00-b838-d9b9c0d34ea1"], "isController": false}, {"data": [0.6176470588235294, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.84375, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d66384be-d5c1-40a3-8380-637d631efe55"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/f6f88b62-29d6-487c-b1f6-0583c2718da6"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.37037037037037035, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=abb5bce1-ad04-4d31-83cb-3d1e5a56b893"], "isController": false}, {"data": [0.24, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.47058823529411764, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/45adf67a-6db7-4299-b878-4bb0ece28916"], "isController": false}, {"data": [0.3958333333333333, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c28b1976-bdc6-4a3a-a988-3719c71cb603"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/4ab6b18b-f05c-4436-abd6-fce806d09610"], "isController": false}, {"data": [0.21818181818181817, 500, 1500, "addBook"], "isController": true}, {"data": [0.9074074074074074, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8932926829268293, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=48b7847b-4ca4-4f29-a848-c42941f0dad1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9d43012d-48ac-4373-a27d-659ae4cbd0ba"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6a820677-fd89-4970-99a3-c86d1d565ec6"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/67cebab0-c5d6-47c0-967b-ee32468ff4c6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6642b06c-c5ab-480b-a219-8840117b5e8f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c28b1976-bdc6-4a3a-a988-3719c71cb603"], "isController": false}, {"data": [0.7692307692307693, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b684b43e-164d-42b0-b989-f3b5360825df"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/71ab6b54-b22a-4a00-b838-d9b9c0d34ea1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1289, 43, 3.335919317300233, 440.45228859581033, 138, 3246, 149.0, 1121.0, 1385.0, 1824.2999999999997, 4.994749506918639, 717.0981032714834, 3.6475283509673693], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 54, 0, 0.0, 2072.5000000000005, 1675, 2639, 2042.0, 2415.5, 2526.5, 2639.0, 0.2495517311496016, 300.2947333392448, 1.2270439124396917], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/1d19b820-2973-4cd4-bfa9-ff62f7b484cf", 1, 0, 0.0, 237.0, 237, 237, 237.0, 237.0, 237.0, 237.0, 4.219409282700422, 1.3474090189873418, 2.517635812236287], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/abb5bce1-ad04-4d31-83cb-3d1e5a56b893", 3, 0, 0.0, 1239.0, 253, 2998, 466.0, 2998.0, 2998.0, 2998.0, 0.020924879681941826, 0.02473249938969101, 0.013418624014786915], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4ab6b18b-f05c-4436-abd6-fce806d09610", 1, 0, 0.0, 274.0, 274, 274, 274.0, 274.0, 274.0, 274.0, 3.6496350364963503, 0.6593578923357664, 2.5162522810218975], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6e072e8c-b978-40e6-9ba9-83ca45c122b1", 1, 0, 0.0, 925.0, 925, 925, 925.0, 925.0, 925.0, 925.0, 1.0810810810810811, 0.1953125, 0.7453547297297297], "isController": false}, {"data": ["deleteBook", 17, 5, 29.41176470588235, 610.5294117647059, 142, 1200, 594.0, 1127.2, 1200.0, 1200.0, 0.09929964544185421, 0.021276865665103183, 0.0660951856465283], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 5, 29.41176470588235, 610.5294117647059, 142, 1200, 594.0, 1127.2, 1200.0, 1200.0, 0.10107255820590264, 0.02165674644462413, 0.06727526033615544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 210.1875, 138, 422, 140.5, 421.3, 422.0, 422.0, 0.10654946225818267, 0.038512323943661976, 0.060207209569473584], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 160.0625, 140, 420, 142.0, 230.30000000000018, 420.0, 420.0, 0.10655017181215204, 0.07918425854399191, 0.05348319171039664], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 227.81249999999994, 140, 975, 141.5, 585.8000000000004, 975.0, 975.0, 0.10654946225818267, 1.9849909890786803, 0.062171195018812644], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f6f88b62-29d6-487c-b1f6-0583c2718da6", 1, 0, 0.0, 932.0, 932, 932, 932.0, 932.0, 932.0, 932.0, 1.0729613733905579, 0.1938455606223176, 0.7397565718884119], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 262.25000000000006, 139, 976, 141.0, 588.9000000000004, 976.0, 976.0, 0.10654946225818267, 6.019010598758033, 0.062067142809576134], "isController": false}, {"data": ["goToProfile", 17, 5, 29.41176470588235, 258.8235294117647, 139, 526, 253.0, 438.7999999999999, 526.0, 526.0, 0.09993709841452733, 0.13638589424597458, 0.06457906824822024], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d66384be-d5c1-40a3-8380-637d631efe55", 1, 0, 0.0, 347.0, 347, 347, 347.0, 347.0, 347.0, 347.0, 2.881844380403458, 0.5206457132564842, 1.9868966138328532], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/48b7847b-4ca4-4f29-a848-c42941f0dad1", 3, 0, 0.0, 331.0, 260, 472, 261.0, 472.0, 472.0, 472.0, 0.08528784648187633, 0.03859052949538024, 0.054693052594172], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=67cebab0-c5d6-47c0-967b-ee32468ff4c6", 1, 0, 0.0, 477.0, 477, 477, 477.0, 477.0, 477.0, 477.0, 2.0964360587002098, 0.3787506551362684, 1.445394392033543], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 175.11764705882354, 140, 425, 142.0, 421.0, 425.0, 425.0, 0.08508508508508508, 0.06323217748998998, 0.042708724349349345], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 206.6470588235294, 139, 421, 141.0, 421.0, 421.0, 421.0, 0.08508636265809798, 0.045319436728279205, 0.04726477061717643], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 9, 0, 0.0, 896.1111111111111, 691, 1120, 837.0, 1120.0, 1120.0, 1120.0, 0.06578033752622077, 19.341603345478333, 0.03751534874542279], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 9, 0, 0.0, 1220.1111111111113, 974, 1403, 1244.0, 1403.0, 1403.0, 1403.0, 0.06571069770158582, 59.12660129897272, 0.03741146167971146], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 9, 0, 0.0, 234.11111111111111, 139, 422, 142.0, 422.0, 422.0, 422.0, 0.06611424541607899, 0.11699122333392102, 0.036608180811442174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 12, 0, 0.0, 210.91666666666666, 141, 421, 141.5, 421.0, 421.0, 421.0, 0.06490380714915435, 0.04823417699268209, 0.032578668822915366], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 12, 0, 0.0, 233.0, 139, 420, 141.5, 419.7, 420.0, 420.0, 0.06490310507271853, 0.01736665116203601, 0.03701505211178478], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 12, 0, 0.0, 210.5, 139, 423, 141.0, 422.1, 423.0, 423.0, 0.06490415819306823, 0.01749369888797542, 0.038156546125221756], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 12, 0, 0.0, 209.83333333333334, 139, 420, 141.0, 419.7, 420.0, 420.0, 0.06490380714915435, 0.01749360427067051, 0.03821972237396492], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 9, 0, 0.0, 173.88888888888889, 140, 422, 142.0, 422.0, 422.0, 422.0, 0.06611375974259709, 0.049133370277457414, 0.03712442563671224], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 411.8823529411764, 140, 1402, 142.0, 1290.0, 1402.0, 1402.0, 0.08496813694864426, 13.510826994564539, 0.048663391853055106], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 772.9444444444443, 139, 1448, 969.0, 1410.2, 1448.0, 1448.0, 0.0858446878830223, 42.92317295379648, 0.04636879950973145], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 353.5294117647059, 139, 1118, 142.0, 1109.2, 1118.0, 1118.0, 0.08496856163219609, 4.427726975394104, 0.04874661219098933], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 662.388888888889, 140, 1131, 694.0, 1122.0, 1131.0, 1131.0, 0.0858430502897203, 14.03289830579202, 0.046451746071488186], "isController": false}, {"data": ["deleteBooks", 17, 5, 29.41176470588235, 434.7647058823529, 142, 999, 274.0, 945.4, 999.0, 999.0, 0.10092974102615862, 0.021626145107282377, 0.06747009399824264], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 12, 0, 0.0, 492.4166666666667, 282, 841, 423.0, 840.4, 841.0, 841.0, 0.06485329643901358, 0.10050994282101032, 0.14585658369047685], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 499.83333333333337, 154, 1517, 456.5, 875.5, 1374.0, 1517.0, 0.09955325476922311, 0.06115136450179818, 0.045012848591943655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 159.83333333333334, 140, 420, 142.0, 192.30000000000035, 420.0, 420.0, 0.08583977529054379, 0.06379303612900764, 0.04308754345638624], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 265.49999999999994, 139, 422, 148.0, 421.1, 422.0, 422.0, 0.0858446878830223, 0.09460054797525765, 0.044952958303327434], "isController": false}, {"data": ["login", 24, 0, 0.0, 2705.875, 1386, 4664, 2750.0, 3954.5, 4546.5, 4664.0, 0.0997887804147887, 44.90113845615323, 0.21261149577145042], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 145.64705882352942, 142, 164, 144.0, 156.79999999999998, 164.0, 164.0, 0.08753952151927413, 0.07086939779245924, 0.03111756429005448], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6642b06c-c5ab-480b-a219-8840117b5e8f", 3, 0, 0.0, 358.3333333333333, 233, 484, 358.0, 484.0, 484.0, 484.0, 0.06207838430658445, 0.028088852274138144, 0.039809380561188594], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6e072e8c-b978-40e6-9ba9-83ca45c122b1", 3, 0, 0.0, 395.0, 240, 699, 246.0, 699.0, 699.0, 699.0, 0.04547383738555751, 0.02923529584520706, 0.029161282438004005], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 981.9444444444445, 284, 1592, 1261.5, 1554.2, 1592.0, 1592.0, 0.08578045921139164, 57.07200316434583, 0.18072907731202165], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9d43012d-48ac-4373-a27d-659ae4cbd0ba", 3, 0, 0.0, 1143.3333333333333, 277, 1653, 1500.0, 1653.0, 1653.0, 1653.0, 0.025422220715720256, 0.02549669987797334, 0.016302661070953416], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6a820677-fd89-4970-99a3-c86d1d565ec6", 1, 0, 0.0, 999.0, 999, 999, 999.0, 999.0, 999.0, 999.0, 1.001001001001001, 0.1808449074074074, 0.6901432682682682], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 441.25, 282, 1119, 288.0, 925.1000000000001, 1119.0, 1119.0, 0.10644880145302614, 8.114024806313079, 0.23770360412356045], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 19, 10, 52.63157894736842, 742.8947368421052, 139, 1666, 149.0, 1546.0, 1666.0, 1666.0, 0.1385778990131795, 78.5503634934759, 0.1963424323703385], "isController": false}, {"data": ["register", 25, 10, 40.0, 822.48, 154, 1689, 927.0, 1575.6000000000004, 1683.6, 1689.0, 0.1027723879369882, 0.03187549844608149, 0.046368010963758345], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=71ab6b54-b22a-4a00-b838-d9b9c0d34ea1", 1, 0, 0.0, 239.0, 239, 239, 239.0, 239.0, 239.0, 239.0, 4.184100418410042, 0.755916579497908, 2.884741108786611], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 654.0588235294117, 282, 1670, 561.0, 1568.3999999999999, 1670.0, 1670.0, 0.08490702680564782, 18.033953992253483, 0.18712420056288365], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 13, 0, 0.0, 147.15384615384613, 142, 172, 144.0, 166.79999999999998, 172.0, 172.0, 0.0695998543756893, 0.054035043192063474, 0.024740573235108306], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 407.4375, 282, 844, 285.5, 842.6, 844.0, 844.0, 0.10305825367789143, 0.15972016463556024, 0.23178042794939838], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d66384be-d5c1-40a3-8380-637d631efe55", 3, 0, 0.0, 344.3333333333333, 236, 548, 249.0, 548.0, 548.0, 548.0, 0.06352163970525959, 0.02874188775726264, 0.040734905670365036], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 165.66666666666666, 140, 425, 142.0, 341.6000000000003, 425.0, 425.0, 0.05347117012743962, 0.039737852018536676, 0.026840020942874968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 164.5, 139, 416, 141.5, 334.7000000000003, 416.0, 416.0, 0.05347236147316356, 0.014308034222311344, 0.030495956152663595], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 141.08333333333334, 139, 144, 141.0, 144.0, 144.0, 144.0, 0.05347259974867878, 0.014412536651011078, 0.031436040086625615], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 164.25, 138, 419, 141.0, 336.5000000000003, 419.0, 419.0, 0.05347236147316356, 0.014412472428313616, 0.03148811910968518], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6f88b62-29d6-487c-b1f6-0583c2718da6", 3, 0, 0.0, 487.3333333333333, 340, 604, 518.0, 604.0, 604.0, 604.0, 0.02882287383267361, 0.029094964764036738, 0.01848341844087468], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, 100.0, 144.2, 142, 149, 143.0, 149.0, 149.0, 149.0, 0.08703977717817044, 0.02566993428496823, 0.05380486225955262], "isController": false}, {"data": ["https://demoqa.com/books", 54, 0, 0.0, 1343.4999999999998, 1107, 2050, 1130.5, 1825.5, 1955.0, 2050.0, 0.23825491511065616, 285.03570928267624, 0.47046038901733084], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=abb5bce1-ad04-4d31-83cb-3d1e5a56b893", 1, 0, 0.0, 763.0, 763, 763, 763.0, 763.0, 763.0, 763.0, 1.3106159895150722, 0.2367812090432503, 0.9036082896461337], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 10, 40.0, 822.48, 154, 1689, 927.0, 1575.6000000000004, 1683.6, 1689.0, 0.10030532942276289, 0.0311103248287788, 0.0452549435481606], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 140.2, 140, 141, 140.0, 141.0, 141.0, 141.0, 0.030023538454148055, 0.008092281848969592, 0.01767987664829226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 140.8, 140, 142, 141.0, 142.0, 142.0, 142.0, 0.03002317789333365, 0.008092184666562585, 0.017650344816198104], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 13, 0, 0.0, 248.3846153846154, 139, 427, 142.0, 424.2, 427.0, 427.0, 0.06623832549513148, 0.017853298668609657, 0.038940890574286284], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 13, 0, 0.0, 215.92307692307693, 139, 563, 141.0, 506.59999999999997, 563.0, 563.0, 0.06623697551779482, 0.017852934807530637, 0.03900478148167019], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 13, 0, 0.0, 141.92307692307693, 139, 146, 142.0, 145.2, 146.0, 146.0, 0.06633160701074062, 0.04929526653825547, 0.03329535742531316], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 141.4, 140, 143, 141.0, 143.0, 143.0, 143.0, 0.03002317789333365, 0.008033545647239668, 0.017122593642291847], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 13, 0, 0.0, 162.07692307692307, 139, 421, 140.0, 309.7999999999999, 421.0, 421.0, 0.06633228392258513, 0.017749068158972973, 0.037830130674599324], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 142.0, 141, 143, 142.0, 143.0, 143.0, 143.0, 0.030022817341179297, 0.022311878902966254, 0.01507004698570914], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 199.8, 143, 420, 146.0, 420.0, 420.0, 420.0, 0.029887146136189747, 0.02352445291578998, 0.0106239464780987], "isController": false}, {"data": ["deleteAccount", 17, 5, 29.41176470588235, 513.9999999999999, 141, 1500, 484.0, 1119.1999999999996, 1500.0, 1500.0, 0.10335728790476538, 0.021315065692676223, 0.07032190475321927], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/45adf67a-6db7-4299-b878-4bb0ece28916", 1, 0, 0.0, 236.0, 236, 236, 236.0, 236.0, 236.0, 236.0, 4.237288135593221, 1.3531183792372883, 2.5283037605932206], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1242.9583333333333, 861, 2692, 1059.0, 1988.0, 2612.0, 2692.0, 0.09888792290038277, 0.05118222571992468, 0.04548458172468778], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 284.2, 283, 285, 284.0, 285.0, 285.0, 285.0, 0.02999724025389664, 0.04648986355755271, 0.06746449639133201], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c28b1976-bdc6-4a3a-a988-3719c71cb603", 3, 0, 0.0, 423.6666666666667, 238, 526, 507.0, 526.0, 526.0, 526.0, 0.025455656246818042, 0.025530233364728643, 0.01632410247598683], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4ab6b18b-f05c-4436-abd6-fce806d09610", 3, 0, 0.0, 423.33333333333337, 239, 777, 254.0, 777.0, 777.0, 777.0, 0.08272438990762443, 0.03743063215221288, 0.05304916930925134], "isController": false}, {"data": ["addBook", 55, 13, 23.636363636363637, 1435.2909090909095, 708, 4715, 1111.0, 2263.8, 3840.9999999999973, 4715.0, 0.26665244520292253, 82.29970159167269, 0.9680639002283514], "isController": true}, {"data": ["https://demoqa.com/books-0", 54, 0, 0.0, 241.48148148148144, 140, 573, 143.0, 565.5, 568.0, 573.0, 0.2394275022390905, 0.17793391523823035, 0.1157388804769041], "isController": false}, {"data": ["https://demoqa.com/books-3", 54, 0, 0.0, 827.3148148148144, 689, 1261, 708.0, 1103.5, 1252.0, 1261.0, 0.23888520238885202, 70.24018123755806, 0.12014246018579959], "isController": false}, {"data": ["https://demoqa.com/books-1", 54, 0, 0.0, 205.09259259259252, 139, 465, 142.0, 422.5, 426.75, 465.0, 0.2395655877342419, 0.42391879392035775, 0.11650748309731687], "isController": false}, {"data": ["https://demoqa.com/books-2", 54, 0, 0.0, 1097.2592592592591, 964, 1454, 984.0, 1269.0, 1394.25, 1454.0, 0.238883088846814, 214.94742325604287, 0.11990811295631094], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 160.74999999999997, 142, 426, 143.0, 229.30000000000018, 426.0, 426.0, 0.11023079572855667, 0.08235015501205649, 0.03918360316913538], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 164, 13, 7.926829268292683, 252.44512195121945, 141, 3246, 144.0, 352.5, 426.0, 3173.8499999999995, 0.6894464249680501, 1.557888801540324, 0.32897895848397457], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 190.5, 141, 431, 143.0, 428.0, 431.0, 431.0, 0.05306869742882161, 0.04109714556743704, 0.01886426353915143], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=48b7847b-4ca4-4f29-a848-c42941f0dad1", 1, 0, 0.0, 257.0, 257, 257, 257.0, 257.0, 257.0, 257.0, 3.8910505836575875, 0.7029730058365758, 2.6826969844357977], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9d43012d-48ac-4373-a27d-659ae4cbd0ba", 1, 0, 0.0, 747.0, 747, 747, 747.0, 747.0, 747.0, 747.0, 1.3386880856760375, 0.241852827978581, 0.9229626840696118], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 160.9375, 139, 426, 143.5, 230.70000000000022, 426.0, 426.0, 0.10771509357748756, 0.08741332301063687, 0.03828934967012253], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6a820677-fd89-4970-99a3-c86d1d565ec6", 3, 0, 0.0, 510.0, 245, 1024, 261.0, 1024.0, 1024.0, 1024.0, 0.027878709029913854, 0.027960384935274932, 0.017877948173479916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 331.75, 282, 845, 285.0, 679.4000000000005, 845.0, 845.0, 0.05343712009547432, 0.08281709921046655, 0.12018133552722399], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/67cebab0-c5d6-47c0-967b-ee32468ff4c6", 3, 0, 0.0, 1082.6666666666667, 275, 2490, 483.0, 2490.0, 2490.0, 2490.0, 0.020949135499008408, 0.02476116894430323, 0.01343417868914276], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6642b06c-c5ab-480b-a219-8840117b5e8f", 1, 0, 0.0, 245.0, 245, 245, 245.0, 245.0, 245.0, 245.0, 4.081632653061225, 0.7374043367346939, 2.814094387755102], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c28b1976-bdc6-4a3a-a988-3719c71cb603", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 13, 0, 0.0, 424.3846153846154, 282, 709, 287.0, 653.4, 709.0, 709.0, 0.0661890869470029, 0.10258015721181016, 0.14886080785053485], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b684b43e-164d-42b0-b989-f3b5360825df", 1, 0, 0.0, 254.0, 254, 254, 254.0, 254.0, 254.0, 254.0, 3.937007874015748, 1.2572281003937007, 2.349132627952756], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 12, 0, 0.0, 143.91666666666663, 142, 148, 143.0, 147.4, 148.0, 148.0, 0.06746424395070613, 0.05593471007241162, 0.023981430466852565], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 175.38888888888889, 141, 425, 144.0, 421.4, 425.0, 425.0, 0.08386017713132969, 0.06510628986270225, 0.029809672339652354], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/71ab6b54-b22a-4a00-b838-d9b9c0d34ea1", 3, 0, 0.0, 398.6666666666667, 235, 544, 417.0, 544.0, 544.0, 544.0, 0.06382842918235783, 0.02888070200634029, 0.04093164241186358], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 176.625, 140, 424, 141.0, 420.5, 424.0, 424.0, 0.10333981360081121, 0.07679843569357162, 0.05187174237384469], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 194.06250000000003, 139, 419, 142.0, 418.3, 419.0, 419.0, 0.1031552615630601, 0.027602091472928192, 0.05883073511018272], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 212.0625, 139, 422, 142.0, 420.6, 422.0, 422.0, 0.10315260137966605, 0.02780284959061311, 0.06064244729546773], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 176.625, 139, 417, 141.0, 415.6, 417.0, 417.0, 0.10334048104993929, 0.02785348903299145, 0.060853818430774795], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 10, 23.25581395348837, 0.7757951900698216], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 5, 11.627906976744185, 0.3878975950349108], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 5, 11.627906976744185, 0.3878975950349108], "isController": false}, {"data": ["401/Unauthorized", 23, 53.48837209302326, 1.7843289371605897], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1289, 43, "401/Unauthorized", 23, "406/Not Acceptable", 10, "Test failed: code expected to contain /200/", 5, "Test failed: code expected to contain /204/", 5, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 19, 10, "Test failed: code expected to contain /200/", 5, "Test failed: code expected to contain /204/", 5, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 10, "406/Not Acceptable", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 164, 13, "401/Unauthorized", 13, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
